'use client';

import { useState } from 'react';
import { Eye, EyeOff, FileText, Loader2, Lock, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface PasswordGateProps {
  documentTitle?: string;
  documentIcon?: string;
  passwordHint?: string;
  isVerifying: boolean;
  /** 锁定剩余秒数（0 表示未锁定） */
  lockedRemaining?: number;
  /** 环境变化等需要重新验证时的提示 */
  reverifyMessage?: string;
  /** 密码验证失败的内联错误（网络异常 / 密码错误等） */
  errorMessage?: string;
  onSubmit: (password: string) => void;
}

/**
 * 将秒数格式化为 mm:ss
 */
function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PasswordGate = ({
  documentTitle,
  documentIcon,
  passwordHint,
  isVerifying,
  lockedRemaining = 0,
  reverifyMessage,
  errorMessage,
  onSubmit,
}: PasswordGateProps) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const isLocked = lockedRemaining > 0;
  const isDisabled = isVerifying || isLocked || password.trim().length === 0;

  const handleSubmit = () => {
    if (isDisabled) return;
    onSubmit(password);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center px-6">
      <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-6 duration-700">
        <div className="rounded-2xl border border-slate-200/70 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/80 shadow-[0_25px_60px_-30px_rgba(15,23,42,0.4)] backdrop-blur">
          <div
            className={`h-0.5 w-full bg-gradient-to-r transition-colors duration-500 ${
              isLocked
                ? 'from-red-500 via-red-400 to-red-300 dark:from-red-600 dark:via-red-500 dark:to-red-400'
                : 'from-slate-900 via-slate-500 to-slate-200 dark:from-slate-100 dark:via-slate-400 dark:to-slate-700'
            }`}
          />
          <div className="p-8 space-y-6">
            <div className="flex items-start gap-4">
              <div
                className={`h-16 w-16 rounded-2xl border flex items-center justify-center transition-colors duration-500 ${
                  isLocked
                    ? 'border-red-200 dark:border-red-900/80 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200'
                }`}
              >
                {documentIcon ? (
                  <span className="text-3xl leading-none">{documentIcon}</span>
                ) : (
                  <FileText className="h-7 w-7" />
                )}
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500">
                  Protected
                </p>
                <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                  {documentTitle || '受保护的文档'}
                </h1>
                <div
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs transition-colors duration-500 ${
                    isLocked
                      ? 'bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>{isLocked ? '访问已被临时锁定' : '该文档已开启密码保护'}</span>
                </div>
              </div>
            </div>

            {/* 锁定状态：显示倒计时提示 */}
            {isLocked ? (
              <div className="space-y-4">
                <div className="flex flex-col items-center gap-3 py-6 rounded-xl bg-red-50/80 dark:bg-red-950/30 border border-red-200/60 dark:border-red-900/50">
                  <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                    <Timer className="h-5 w-5" />
                    <span className="text-2xl font-bold font-mono tabular-nums">
                      {formatCountdown(lockedRemaining)}
                    </span>
                  </div>
                  <p className="text-sm text-red-600 dark:text-red-400 text-center px-4">
                    密码错误次数过多，请等待倒计时结束后再试
                  </p>
                </div>
                <p className="text-xs text-center text-slate-400 dark:text-slate-500">
                  如果您没有密码，请联系文档创建者获取。
                </p>
              </div>
            ) : (
              <>
                {reverifyMessage && (
                  <div className="rounded-xl border border-amber-200/70 bg-amber-50/80 px-4 py-3 text-sm text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
                    {reverifyMessage}
                  </div>
                )}
                {errorMessage && (
                  <div className="rounded-xl border border-red-200/70 bg-red-50/80 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                    {errorMessage}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm text-slate-600 dark:text-slate-300">
                    访问密码
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                          handleSubmit();
                        }
                      }}
                      disabled={isVerifying}
                      placeholder="请输入访问密码"
                      className="pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                      disabled={isVerifying}
                      aria-label={showPassword ? '隐藏密码' : '显示密码'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {passwordHint && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">🔒 {passwordHint}</p>
                  )}
                </div>

                <Button
                  type="button"
                  className="w-full"
                  disabled={isDisabled}
                  onClick={handleSubmit}
                >
                  {isVerifying ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      验证中...
                    </span>
                  ) : (
                    '提交验证'
                  )}
                </Button>

                <p className="text-xs text-center text-slate-400 dark:text-slate-500">
                  如果您没有密码，请联系文档创建者获取。
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
