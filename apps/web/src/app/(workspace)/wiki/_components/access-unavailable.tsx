'use client';

import { Loader2, RefreshCw, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AccessUnavailableProps {
  onRetry: () => void | Promise<void>;
  isRetrying?: boolean;
}

/**
 * 访问校验的传输层失败页面（断网 / 超时 / 服务不可达）。
 * 与 AccessDenied 语义区分：这里不代表"被拒绝访问"，只表示"暂时连不上"。
 */
export const AccessUnavailable = ({ onRetry, isRetrying = false }: AccessUnavailableProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-6">
      <div className="w-full max-w-md text-center space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 flex items-center justify-center shadow-sm">
          <WifiOff className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            网络连接异常
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            无法连接到服务器，请检查网络后重试。你并未被拒绝访问。
          </p>
        </div>
        <Button onClick={() => void onRetry()} disabled={isRetrying}>
          {isRetrying ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              重新连接中...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              重新连接
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
