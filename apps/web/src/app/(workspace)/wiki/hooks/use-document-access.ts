'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import type {
  AccessVerifyResponse,
  AccessPhase,
  AccessDocumentData,
  AccessMeta,
} from '@/types/document-access';
import { AccessCode } from '@/types/document-access';

export interface UseDocumentAccessOptions {
  documentId: string;
}

export interface UseDocumentAccessResult {
  phase: AccessPhase;
  response: AccessVerifyResponse | null;
  document: AccessDocumentData | null;
  meta: AccessMeta | null;
  isVerifying: boolean;
  verifyPassword: (password: string) => Promise<void>;
  retryAccess: () => Promise<void>;
}

export const useDocumentAccess = ({
  documentId,
}: UseDocumentAccessOptions): UseDocumentAccessResult => {
  const [phase, setPhase] = useState<AccessPhase>('checking');
  const [response, setResponse] = useState<AccessVerifyResponse | null>(null);
  const [document, setDocument] = useState<AccessDocumentData | null>(null);
  const [meta, setMeta] = useState<AccessMeta | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const applyResponse = useCallback(
    (data: AccessVerifyResponse) => {
      setResponse(data);
      setDocument(data.document ?? null);
      setMeta(data.meta ?? null);

      if (data.accessible) {
        setPhase('granted');
        toast.success('验证通过');
        return;
      }

      if (data.code === AccessCode.PASSWORD_REQUIRED) {
        setPhase('password_required');
        toast.info('请输入访问密码', {
          description: data.meta?.passwordHint || '需要密码才能访问该文档。',
        });
        return;
      }

      setPhase('denied');
      toast.error(data.message || '访问被拒绝');
    },
    [setPhase],
  );

  const checkAccess = useCallback(async () => {
    if (!documentId) return;
    setPhase('checking');

    try {
      const token = window.localStorage.getItem('token');
      const res = await fetch(`/api/documents/${documentId}/access`, {
        method: 'GET',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!res.ok) {
        throw new Error('request_failed');
      }

      const data = (await res.json()) as AccessVerifyResponse;
      applyResponse(data);
    } catch {
      setPhase('denied');
      toast.error('网络错误，请稍后重试');
    }
  }, [documentId, applyResponse]);

  const verifyPassword = useCallback(
    async (password: string) => {
      if (!documentId) return;
      setIsVerifying(true);

      try {
        const token = window.localStorage.getItem('token');
        const res = await fetch(`/api/documents/${documentId}/access/verify-password`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ password }),
        });

        if (!res.ok) {
          throw new Error('request_failed');
        }

        const data = (await res.json()) as AccessVerifyResponse;
        setResponse(data);
        setDocument(data.document ?? null);
        setMeta(data.meta ?? null);

        if (data.accessible) {
          setPhase('granted');
          toast.success('验证成功', {
            description: '密码正确，正在加载文档...',
          });
          return;
        }

        if (data.code === AccessCode.PASSWORD_INCORRECT) {
          setPhase('password_required');
          const remaining = data.meta?.remainingAttempts;
          toast.error(
            remaining !== undefined ? `${data.message}，剩余 ${remaining} 次尝试` : data.message,
          );
          return;
        }

        if (data.code === AccessCode.RATE_LIMITED) {
          setPhase('password_required');
          toast.error('尝试次数过多，请稍后再试');
          return;
        }

        setPhase('denied');
        toast.error(data.message || '访问被拒绝');
      } catch {
        setPhase('denied');
        toast.error('网络错误，请稍后重试');
      } finally {
        setIsVerifying(false);
      }
    },
    [documentId],
  );

  const retryAccess = useCallback(async () => {
    await checkAccess();
  }, [checkAccess]);

  useEffect(() => {
    if (!documentId) return;
    void checkAccess();
  }, [documentId, checkAccess]);

  return {
    phase,
    response,
    document,
    meta,
    isVerifying,
    verifyPassword,
    retryAccess,
  };
};
