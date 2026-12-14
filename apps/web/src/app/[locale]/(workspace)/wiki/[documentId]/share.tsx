'use client';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';

import { SharePanelErrorBoundary } from '../_components/share/share-panel-error-boundary';
import { SharePanelMainView } from '../_components/share/share-panel-main-view';
import { SharePanelPasswordView } from '../_components/share/share-panel-password-view';
import { SharePanelScopeView } from '../_components/share/share-panel-scope-view';
import { useSharePanel } from '../hooks/use-share-panel';
import type { ShareScope } from '../types/share';

const SHARE_LINK = 'https://doing-ai.yuque.com/or...';
const COPY_FEEDBACK_DURATION = 2000;

export function SharePanel({ documentId }: { documentId: string }) {
  const t = useTranslations('workspace.wiki.sharePanel');
  const {
    currentView,
    setCurrentView,
    shareScope,
    scopeDraft,
    isPublicShare,
    passwordStatus,
    passwordValue,
    passwordError,
    showQrCode,
    isCopied,
    isLoading,
    isError,
    isUpdating,
    isSavingPassword,
    isClearingPassword,
    setPasswordValue,
    setPasswordError,
    setShowQrCode,
    setIsCopied,
    handleSelectShareScope,
    handleCancelShareScope,
    handleConfirmShareScope,
    handleClosePublicShare,
    handleReopenPublicShare,
    handleSavePassword,
    handleClearPassword,
    handleBackToMain,
    retryLoadSettings,
  } = useSharePanel({ documentId, t });

  const shareScopeLabel: Record<ShareScope, string> = {
    space_all: t('scopeMap.space_all'),
    public_all: t('scopeMap.public_all'),
  };

  const shareScopeDescription: Record<ShareScope, string> = {
    space_all: t('scopeDesc.space_all'),
    public_all: t('scopeDesc.public_all'),
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(SHARE_LINK);
      setIsCopied(true);
      toast.success(t('copyLinkSuccess'));
      window.setTimeout(() => setIsCopied(false), COPY_FEEDBACK_DURATION);
    } catch (error) {
      console.error('Copy link failed', error);
      toast.error(t('copyLinkError'));
    }
  };

  const handlePasswordChange = (value: string) => {
    setPasswordValue(value);
    setPasswordError('');
  };

  if (isLoading) {
    return (
      <div className="w-full rounded-xl border border-border/60 bg-card/95 p-6">
        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
        <div className="mt-3 h-3 w-full animate-pulse rounded bg-muted/70" />
        <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-muted/70" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full rounded-xl border border-border/60 bg-card/95 p-6 text-center">
        <p className="text-sm font-medium text-foreground">{t('loadSettingsErrorShort')}</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => retryLoadSettings()}>
          {t('retry')}
        </Button>
      </div>
    );
  }
  // 分享面板，模拟原生导航栈交互
  return (
    <SharePanelErrorBoundary
      resetKey={documentId}
      title={t('sharePanelRenderError')}
      description={t('sharePanelRenderErrorHint')}
    >
      <div className="relative w-full bg-card/95 text-card-foreground rounded-xl overflow-hidden backdrop-blur-xl transition-all duration-300">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-emerald-400/8 blur-3xl" />
          <div className="absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-blue-400/8 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.5),transparent_60%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.04),transparent_60%)]" />
        </div>
        <div className="relative">
          {currentView === 'main' && (
            <SharePanelMainView
              shareLink={SHARE_LINK}
              isPublicShare={isPublicShare}
              shareScope={shareScope}
              passwordSet={passwordStatus === 'set'}
              showQrCode={showQrCode}
              isCopied={isCopied}
              isUpdating={isUpdating}
              shareScopeLabel={shareScopeLabel}
              statusDescription={isPublicShare ? shareScopeLabel[shareScope] : t('shareClosedDesc')}
              onCopyLink={handleCopyLink}
              onToggleQrCode={() => setShowQrCode((visible) => !visible)}
              onOpenScope={() => setCurrentView('scope')}
              onOpenPassword={() => setCurrentView('password')}
              onConfirmClosePublicShare={handleClosePublicShare}
              onReopenPublicShare={handleReopenPublicShare}
              t={t}
            />
          )}
          {currentView === 'scope' && (
            <SharePanelScopeView
              draftScope={scopeDraft}
              isUpdating={isUpdating}
              shareScopeLabel={shareScopeLabel}
              shareScopeDescription={shareScopeDescription}
              onSelectScope={handleSelectShareScope}
              onCancel={handleCancelShareScope}
              onConfirm={handleConfirmShareScope}
              t={t}
            />
          )}
          {currentView === 'password' && (
            <SharePanelPasswordView
              passwordStatus={passwordStatus}
              passwordValue={passwordValue}
              passwordError={passwordError}
              isSavingPassword={isSavingPassword}
              isClearingPassword={isClearingPassword}
              onPasswordChange={handlePasswordChange}
              onSave={handleSavePassword}
              onClear={handleClearPassword}
              onBack={handleBackToMain}
              t={t}
              passwordHints={t.raw('passwordHints') as string[]}
            />
          )}
        </div>
      </div>
    </SharePanelErrorBoundary>
  );
}

export default SharePanel;
