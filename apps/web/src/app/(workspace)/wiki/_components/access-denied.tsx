'use client';

import Link from 'next/link';
import { ShieldX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { AccessCode } from '@/types/document-access';

interface AccessDeniedProps {
  code?: AccessCode;
  message?: string;
}

const codeMessageMap: Record<string, string> = {
  NOT_FOUND: '文档不存在或已被删除。',
  PASSWORD_REQUIRED: '该文档需要密码访问。',
  PASSWORD_INCORRECT: '密码错误，请重试。',
  LOGIN_REQUIRED: '请先登录后访问该文档。',
  MEMBERSHIP_REQUIRED: '仅空间成员可访问该文档。',
  SHARE_DISABLED: '分享已关闭，无法访问该文档。',
  TOKEN_EXPIRED: '访问已过期，请重新验证。',
  REVERIFY_REQUIRED: '设备环境发生变化，请重新验证后继续访问。',
  TOKEN_REJECTED: '访问凭据无效，请重新验证。',
  RATE_LIMITED: '尝试次数过多，请稍后再试。',
  SERVER_ERROR: '服务暂时不可用，请稍后再试。',
};

export const AccessDenied = ({ code, message }: AccessDeniedProps) => {
  const description = message || (code ? codeMessageMap[code] : '未知错误') || '无法访问该文档。';

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-6">
      <div className="w-full max-w-md text-center space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center shadow-lg">
          <ShieldX className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            无法访问该文档
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
        </div>
        <Button asChild>
          <Link href="/">返回首页</Link>
        </Button>
      </div>
    </div>
  );
};
