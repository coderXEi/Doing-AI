import { AccessCode } from '@/types/document-access';
import type { AccessPhase, AccessVerifyResponse } from '@/types/document-access';

export type AccessSource = 'check' | 'verify';
export type AccessNotificationType = 'success' | 'info' | 'error';

export interface AccessNotification {
  type: AccessNotificationType;
  title: string;
  description?: string;
}

export interface AccessTransition {
  phase: AccessPhase;
  startsLockCountdown?: boolean;
  notify?: (data: AccessVerifyResponse, source: AccessSource) => AccessNotification;
}

const transition = (
  phase: AccessPhase,
  notify: AccessTransition['notify'],
  startsLockCountdown = false,
): AccessTransition => ({ phase, notify, startsLockCountdown });

/**
 * 访问码 -> 页面阶段/提示策略。
 * verifyPassword 与 checkAccess 共用同一张表，新增 AccessCode 时只需要补充这里。
 */
export const ACCESS_TRANSITIONS: Record<AccessCode, AccessTransition> = {
  [AccessCode.GRANTED]: transition('granted', (_data, source) =>
    source === 'verify'
      ? {
          type: 'success',
          title: '验证成功',
          description: '密码正确，正在加载文档...',
        }
      : { type: 'success', title: '验证通过' },
  ),
  [AccessCode.PASSWORD_REQUIRED]: transition('password_required', (data) => ({
    type: 'info',
    title: '请输入访问密码',
    description: data.meta?.passwordHint || '需要密码才能访问该文档。',
  })),
  [AccessCode.PASSWORD_INCORRECT]: transition('password_required', (data) => ({
    type: 'error',
    title:
      data.meta?.remainingAttempts === undefined
        ? data.message
        : `${data.message}，剩余 ${data.meta.remainingAttempts} 次尝试`,
  })),
  [AccessCode.LOGIN_REQUIRED]: transition('denied', (data) => ({
    type: 'error',
    title: data.message || '请先登录后访问该文档',
  })),
  [AccessCode.MEMBERSHIP_REQUIRED]: transition('denied', (data) => ({
    type: 'error',
    title: data.message || '仅空间成员可访问该文档',
  })),
  [AccessCode.NOT_FOUND]: transition('denied', (data) => ({
    type: 'error',
    title: data.message || '文档不存在或已被删除',
  })),
  [AccessCode.SHARE_DISABLED]: transition('denied', (data) => ({
    type: 'error',
    title: data.message || '分享已关闭，无法访问',
  })),
  [AccessCode.TOKEN_EXPIRED]: transition('reverify_required', (data) => ({
    type: 'info',
    title: data.message || '访问已过期，请重新验证',
  })),
  [AccessCode.REVERIFY_REQUIRED]: transition('reverify_required', (data) => ({
    type: 'info',
    title: data.message || '设备环境发生变化，请重新验证',
    description: 'IP 变化通常会自动放行；UA 或设备变化需要重新确认身份。',
  })),
  [AccessCode.TOKEN_REJECTED]: transition('reverify_required', (data) => ({
    type: 'error',
    title: data.message || '访问凭据无效，请重新验证',
  })),
  [AccessCode.RATE_LIMITED]: transition(
    'password_required',
    (data) => ({
      type: 'error',
      title: data.message || '密码错误次数过多，已被临时锁定',
    }),
    true,
  ),
  [AccessCode.SERVER_ERROR]: transition('network_error', (data) => ({
    type: 'error',
    title: data.message || '服务暂时不可用，请稍后重试',
  })),
};

export const resolveAccessTransition = (data: AccessVerifyResponse): AccessTransition => {
  if (data.accessible) {
    return ACCESS_TRANSITIONS[AccessCode.GRANTED];
  }

  return ACCESS_TRANSITIONS[data.code] ?? ACCESS_TRANSITIONS[AccessCode.SERVER_ERROR];
};
