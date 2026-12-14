'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

import type {
  AccessDocumentData,
  AccessMeta,
  AccessPhase,
  AccessVerifyResponse,
} from '@/types/document-access';
import {
  checkDocumentAccess,
  describeAccessError,
  isAbortError,
  verifyDocumentPassword,
} from '../services/document-access';
import { resolveAccessTransition } from './access-transitions';
import type { AccessSource } from './access-transitions';

const accessKey = (documentId: string) => ['document-access', documentId] as const;

export interface UseDocumentAccessOptions {
  documentId: string;
}

export interface UseDocumentAccessResult {
  phase: AccessPhase;
  response: AccessVerifyResponse | null;
  document: AccessDocumentData | null;
  meta: AccessMeta | null;
  isVerifying: boolean;
  /** 是否正在请求访问校验接口（含重试） */
  isChecking: boolean;
  /** 锁定剩余秒数（0 表示未锁定） */
  lockedRemaining: number;
  /** 密码验证过程中的内联错误（网络异常 / 密码错误等） */
  verifyError: string | null;
  verifyPassword: (password: string) => Promise<void>;
  retryAccess: () => Promise<void>;
}

/**
 * 文档访问控制 Hook。
 *
 * 设计要点：
 * 1. 校验走 `useQuery`，密码验证走 `useMutation`，不再手写 fetch；
 * 2. `AccessCode -> 阶段/提示` 统一由 `access-transitions` 策略表决定，替代 if 链；
 * 3. 网络异常与业务拒绝分离：请求失败进入 `network_error`，只有后端明确返回
 *    LOGIN_REQUIRED / NOT_FOUND / SHARE_DISABLED 等业务码才进入 `denied`；
 * 4. 密码验证失败不改变阶段、不丢输入，错误通过 `verifyError` 内联展示。
 */
export const useDocumentAccess = ({
  documentId,
}: UseDocumentAccessOptions): UseDocumentAccessResult => {
  const [phase, setPhase] = useState<AccessPhase>('checking');
  const [response, setResponse] = useState<AccessVerifyResponse | null>(null);
  const [lockedRemaining, setLockedRemaining] = useState(0);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const lockTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // 记录已消费的响应时间戳，避免同一份数据重复弹 toast
  const appliedAtRef = useRef(0);

  const startLockCountdown = useCallback((seconds: number) => {
    if (seconds <= 0) return;
    if (lockTimerRef.current) {
      clearInterval(lockTimerRef.current);
    }
    setLockedRemaining(seconds);
    lockTimerRef.current = setInterval(() => {
      setLockedRemaining((prev) => {
        if (prev <= 1) {
          if (lockTimerRef.current) {
            clearInterval(lockTimerRef.current);
            lockTimerRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    return () => {
      if (lockTimerRef.current) {
        clearInterval(lockTimerRef.current);
      }
    };
  }, []);

  /** 应用一次访问结果：更新阶段、启动倒计时并给出提示 */
  const applyTransition = useCallback(
    (data: AccessVerifyResponse, source: AccessSource) => {
      const next = resolveAccessTransition(data);

      setResponse(data);
      setPhase(next.phase);

      if (next.startsLockCountdown) {
        startLockCountdown(data.meta?.retryAfterSeconds ?? 0);
      }

      const notification = next.notify?.(data, source);
      if (!notification) {
        setVerifyError(null);
        return;
      }

      // 密码验证阶段的错误改为内联展示：保留用户已输入密码，也避免 toast 与表单双重提示
      const keepInline =
        source === 'verify' &&
        (next.phase === 'password_required' || next.phase === 'reverify_required');

      if (keepInline) {
        setVerifyError(notification.title);
        return;
      }

      setVerifyError(null);
      toast[notification.type](
        notification.title,
        notification.description ? { description: notification.description } : undefined,
      );
    },
    [startLockCountdown],
  );

  const accessQuery = useQuery({
    queryKey: accessKey(documentId),
    queryFn: ({ signal }) => checkDocumentAccess(documentId, signal),
    enabled: Boolean(documentId),
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 0,
    gcTime: 0,
  });

  const { data, dataUpdatedAt, error, isError, isPending, isFetching, refetch } = accessQuery;

  // 成功响应 -> 状态机迁移（同一份数据只消费一次）
  useEffect(() => {
    if (!data || appliedAtRef.current === dataUpdatedAt) return;
    appliedAtRef.current = dataUpdatedAt;
    applyTransition(data, 'check');
  }, [data, dataUpdatedAt, applyTransition]);

  // 传输层失败 -> network_error；业务拒绝由 applyTransition 判定
  useEffect(() => {
    if (!documentId) return;
    if (isPending) {
      setPhase('checking');
      return;
    }
    if (isError) {
      if (isAbortError(error)) return;
      setResponse(null);
      setPhase('network_error');
    }
  }, [documentId, isPending, isError, error]);

  const verifyMutation = useMutation({
    mutationFn: (password: string) => verifyDocumentPassword(documentId, password),
    onMutate: () => {
      setVerifyError(null);
    },
    onSuccess: (result) => {
      applyTransition(result, 'verify');
    },
    onError: (mutationError) => {
      // 不切换阶段：网络抖动不应让用户丢失已输入的密码
      setVerifyError(describeAccessError(mutationError));
    },
  });

  const { mutateAsync: submitPassword } = verifyMutation;

  const verifyPassword = useCallback(
    async (password: string) => {
      if (!documentId) return;
      try {
        await submitPassword(password);
      } catch {
        // 错误已由 onError 收敛到 verifyError
      }
    },
    [documentId, submitPassword],
  );

  const retryAccess = useCallback(async () => {
    if (!documentId) return;
    appliedAtRef.current = 0;
    setPhase('checking');
    await refetch();
  }, [documentId, refetch]);

  return {
    phase,
    response,
    document: response?.document ?? null,
    meta: response?.meta ?? null,
    isVerifying: verifyMutation.isPending,
    isChecking: isFetching,
    lockedRemaining,
    verifyError,
    verifyPassword,
    retryAccess,
  };
};
