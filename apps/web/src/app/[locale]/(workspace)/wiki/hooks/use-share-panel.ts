import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import type { PasswordStatus, SharePanelView, ShareScope, ShareSettings } from '../types/share';
import { useShareSettings } from './use-share-settings';

const DEFAULT_SHARE_SETTINGS: ShareSettings = {
  isPublic: false,
  shareScope: 'space_all',
  passwordSet: false,
  passwordHint: null,
};

interface UseSharePanelOptions {
  documentId: string;
  t: (key: string) => string;
}

export const useSharePanel = ({ documentId, t }: UseSharePanelOptions) => {
  const {
    settings: remoteSettings,
    isLoading,
    isError,
    refetch,
    isUpdating,
    isSavingPassword,
    isClearingPassword,
    updateSettings,
    savePassword,
    removePassword,
  } = useShareSettings({ documentId });

  const settings = remoteSettings ?? DEFAULT_SHARE_SETTINGS;
  const [currentView, setCurrentView] = useState<SharePanelView>('main');
  const [scopeDraft, setScopeDraft] = useState<ShareScope>('space_all');
  const [lastShareScope, setLastShareScope] = useState<ShareScope>('space_all');
  const [passwordValue, setPasswordValue] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showQrCode, setShowQrCode] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (remoteSettings) {
      setLastShareScope(remoteSettings.shareScope);
      setScopeDraft(remoteSettings.shareScope);
    }
  }, [remoteSettings]);

  useEffect(() => {
    if (isError) {
      toast.error(t('loadSettingsError'));
    }
  }, [isError, t]);

  const passwordStatus: PasswordStatus = settings.passwordSet ? 'set' : 'none';
  const isPublicShare = settings.isPublic;
  const shareScope = settings.shareScope;

  const handleSaveShareScope = async (newScope: ShareScope) => {
    if (newScope === shareScope) return true;

    setLastShareScope(newScope);
    const ok = await updateSettings({ shareScope: newScope });

    if (ok) {
      toast.success(t('shareScopeUpdateSuccess'));
    } else {
      toast.error(t('shareScopeUpdateError'));
    }

    return ok;
  };

  const handleSelectShareScope = (nextScope: ShareScope) => {
    setScopeDraft(nextScope);
  };

  const handleCancelShareScope = () => {
    setScopeDraft(shareScope);
    handleBackToMain();
  };

  const handleConfirmShareScope = async () => {
    if (scopeDraft === shareScope) {
      handleBackToMain();
      return;
    }

    const ok = await handleSaveShareScope(scopeDraft);
    if (ok) {
      handleBackToMain();
    }
  };

  const handleClosePublicShare = async () => {
    setLastShareScope(shareScope);
    const ok = await updateSettings({ isPublic: false });

    if (!ok) {
      toast.error(t('shareCloseError'));
    }
  };

  const handleReopenPublicShare = async () => {
    const ok = await updateSettings({ isPublic: true, shareScope: lastShareScope });

    if (ok) {
      toast.success(t('shareEnabledNotice'));
    } else {
      toast.error(t('shareReopenError'));
    }
  };

  const validatePassword = () => {
    if (passwordValue.length < 6) {
      setPasswordError(t('passwordMinLength'));
      return false;
    }
    setPasswordError('');
    return true;
  };

  const handleSavePassword = async () => {
    if (!validatePassword()) return;

    const ok = await savePassword(passwordValue);

    if (ok) {
      setPasswordValue('');
      setCurrentView('main');
      toast.success(t('passwordSetSuccess'));
    } else {
      toast.error(t('passwordSetError'));
    }
  };

  const handleClearPassword = async () => {
    const ok = await removePassword();

    if (ok) {
      setPasswordValue('');
      setPasswordError('');
      setCurrentView('main');
      toast.success(t('passwordClearSuccess'));
    } else {
      toast.error(t('passwordClearError'));
    }
  };

  const handleBackToMain = () => {
    setCurrentView('main');
    setPasswordError('');
  };

  return {
    settings,
    isError,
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
    isUpdating,
    isSavingPassword,
    isClearingPassword,
    setPasswordValue,
    setPasswordError,
    setShowQrCode,
    setIsCopied,
    handleSaveShareScope,
    handleSelectShareScope,
    handleCancelShareScope,
    handleConfirmShareScope,
    handleClosePublicShare,
    handleReopenPublicShare,
    handleSavePassword,
    handleClearPassword,
    handleBackToMain,
    retryLoadSettings: refetch,
  };
};
