'use client';

import { AlertCircle, ChevronLeft, Lock } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { PasswordStatus } from '../../types/share';

interface SharePanelPasswordViewProps {
  passwordStatus: PasswordStatus;
  passwordValue: string;
  passwordError: string;
  isSavingPassword: boolean;
  isClearingPassword: boolean;
  onPasswordChange: (value: string) => void;
  onSave: () => void;
  onClear: () => void;
  onBack: () => void;
  t: (key: string) => string;
  passwordHints: string[];
}

export const SharePanelPasswordView = ({
  passwordStatus,
  passwordValue,
  passwordError,
  isSavingPassword,
  isClearingPassword,
  onPasswordChange,
  onSave,
  onClear,
  onBack,
  t,
  passwordHints,
}: SharePanelPasswordViewProps) => {
  const isBusy = isSavingPassword || isClearingPassword;

  return (
    <>
      <div className="px-5 py-3.5 border-b flex items-center gap-3 bg-muted/20">
        <Button
          size="icon"
          variant="ghost"
          onClick={onBack}
          className="h-8 w-8 -ml-1.5 text-muted-foreground hover:text-foreground hover:bg-background/80"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold">
            {passwordStatus === 'none' ? t('setPassword') : t('modifyPassword')}
          </h3>
          <p className="text-[11px] text-muted-foreground/80">{t('passwordTip')}</p>
        </div>
      </div>

      <div className="px-5 py-5 space-y-5">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs font-medium text-foreground/80">
              {t('passwordAccess')}
            </Label>
            <Input
              id="password"
              type="password"
              value={passwordValue}
              disabled={isBusy}
              onChange={(event) => onPasswordChange(event.target.value)}
              placeholder={t('enterPassword')}
              className="h-9 text-sm bg-muted/40 border-muted-foreground/20 focus-visible:ring-primary/30"
            />
          </div>
          {passwordError && (
            <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 px-3 py-2.5 rounded-lg border border-destructive/20">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-br from-blue-50/80 to-blue-100/40 dark:from-blue-950/30 dark:to-blue-900/20 border border-blue-200/60 dark:border-blue-800/40 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
            <div className="text-xs text-muted-foreground/90 space-y-1 leading-relaxed">
              {passwordHints.map((hint) => (
                <p key={hint}>· {hint}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-1">
          {passwordStatus === 'set' && (
            <Button
              variant="outline"
              size="sm"
              disabled={isBusy}
              className="flex-1 h-9 text-sm border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50"
              onClick={onClear}
            >
              {t('clearPassword')}
            </Button>
          )}
          <Button className="flex-1 h-9 text-sm shadow-sm" disabled={isBusy} onClick={onSave}>
            {passwordStatus === 'none' ? t('savePassword') : t('updatePassword')}
          </Button>
        </div>
      </div>
    </>
  );
};
