import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Globe,
  Copy,
  QrCode,
  Settings,
  Lock,
  Search,
  ChevronRight,
  Check,
  AlertCircle,
  Link2,
  ChevronLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type ShareScope = 'space_all' | 'public_all' | 'only_collaborator';
type PasswordStatus = 'none' | 'set';
type PanelView = 'main' | 'scope' | 'password';

export function SharePanel() {
  const t = useTranslations('workspace.wiki.sharePanel');
  const [shareLink] = useState('https://doing-ai.yuque.com/or...');
  const [isCopied, setIsCopied] = useState(false);
  const [shareScope, setShareScope] = useState<ShareScope>('space_all');
  const [passwordStatus, setPasswordStatus] = useState<PasswordStatus>('none');
  const [passwordValue, setPasswordValue] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isPublicShare, setIsPublicShare] = useState(true);
  const [allowSearch, setAllowSearch] = useState(true);
  const [currentView, setCurrentView] = useState<PanelView>('main');
  const [showQrCode, setShowQrCode] = useState(false);
  const [isCloseDialogOpen, setIsCloseDialogOpen] = useState(false);

  const shareScopeMap: Record<ShareScope, string> = {
    space_all: t('scopeMap.space_all'),
    public_all: t('scopeMap.public_all'),
    only_collaborator: t('scopeMap.only_collaborator'),
  };

  const scopeDescMap: Record<ShareScope, string> = {
    space_all: t('scopeDesc.space_all'),
    public_all: t('scopeDesc.public_all'),
    only_collaborator: t('scopeDesc.only_collaborator'),
  };

  const passwordHints = [t('passwordHints.0'), t('passwordHints.1'), t('passwordHints.2')];

  // Fallback copy function using document.execCommand
  const fallbackCopyToClipboard = (text: string): boolean => {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textArea);
    }
  };

  const handleCopyLink = async () => {
    try {
      // Feature detection for Clipboard API
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareLink);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      } else {
        // Fallback for browsers without Clipboard API
        const success = fallbackCopyToClipboard(shareLink);
        if (success) {
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2000);
        } else {
          toast.error(t('copyFailed'));
        }
      }
    } catch {
      // Fallback if Clipboard API throws error
      const success = fallbackCopyToClipboard(shareLink);
      if (success) {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      } else {
        toast.error(t('copyFailed'));
      }
    }
  };

  const validatePassword = () => {
    if (passwordValue.length < 6) {
      setPasswordError(t('passwordMinLength'));
      return false;
    }
    if (passwordValue !== confirmPassword) {
      setPasswordError(t('passwordMismatch'));
      return false;
    }
    setPasswordError('');
    return true;
  };

  const handleSavePassword = () => {
    if (!validatePassword()) return;
    setPasswordStatus('set');
    setCurrentView('main');
  };

  const handleClearPassword = () => {
    setPasswordValue('');
    setConfirmPassword('');
    setPasswordStatus('none');
    setPasswordError('');
    setCurrentView('main');
  };

  const handleSaveShareScope = (newScope: ShareScope) => {
    setShareScope(newScope);
  };

  const handleClosePublicShare = () => {
    setIsPublicShare(false);
    setShareScope('only_collaborator');
    setPasswordStatus('none');
    setIsCloseDialogOpen(false);
  };

  const handleReopenPublicShare = () => {
    setIsPublicShare(true);
    setShareScope('space_all');
  };

  const handleBackToMain = () => {
    setCurrentView('main');
    setPasswordError('');
  };

  // Main view
  const renderMainView = () => (
    <>
      {/* Header status bar */}
      <div className="px-8 py-5 bg-gradient-to-b from-muted/30 to-muted/10 border-b">
        <div className="flex items-start gap-4">
          <div
            className={cn(
              'w-11 h-11 rounded-lg flex items-center justify-center shrink-0 transition-all shadow-sm',
              isPublicShare
                ? 'bg-gradient-to-br from-emerald-400/20 to-emerald-600/20 text-emerald-600 dark:text-emerald-500 ring-1 ring-emerald-500/20'
                : 'bg-muted/60 text-muted-foreground ring-1 ring-border/50',
            )}
          >
            <Globe className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 mb-1.5">
              <h3 className="text-base font-semibold tracking-tight">
                {isPublicShare ? t('publicShare') : t('shareClosed')}
              </h3>
              {isPublicShare && (
                <Badge
                  variant="secondary"
                  className="text-[10px] h-5 px-2 rounded-full font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-500 border-emerald-500/20"
                >
                  {t('shareEnabled')}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground/90">
              {isPublicShare ? shareScopeMap[shareScope] : t('shareClosedDesc')}
            </p>
          </div>
        </div>
      </div>

      {/* Main content area */}
      {isPublicShare ? (
        <div className="px-8 py-6 space-y-6">
          {/* Share link section */}
          <div className="space-y-3">
            <Label className="text-sm font-medium flex items-center gap-2 text-foreground/80">
              <Link2 className="w-4 h-4" />
              {t('shareLink')}
            </Label>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Input
                  value={shareLink}
                  readOnly
                  className="pr-20 bg-muted/40 hover:bg-muted/60 transition-all font-mono text-xs h-10 border-muted-foreground/20 focus-visible:ring-primary/30"
                />
                <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-background/80"
                    onClick={handleCopyLink}
                    title={t('copyLink')}
                  >
                    {isCopied ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-background/80"
                    onClick={() => setShowQrCode(!showQrCode)}
                    title={t('qrCode')}
                  >
                    <QrCode className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <Button
                size="sm"
                variant={isCopied ? 'default' : 'outline'}
                onClick={handleCopyLink}
                className={cn(
                  'px-6 h-10 text-sm font-medium shadow-sm transition-all min-w-[100px]',
                  isCopied
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
                    : 'hover:bg-accent',
                )}
              >
                {isCopied ? (
                  <>
                    <Check className="w-4 h-4 mr-1.5" />
                    {t('copied')}
                  </>
                ) : (
                  t('copyLink')
                )}
              </Button>
            </div>

            {/* QR code display area */}
            {showQrCode && (
              <div className="p-5 bg-gradient-to-br from-muted/30 to-muted/10 rounded-xl border border-border/60 mt-3 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center gap-5">
                  <div className="w-28 h-28 bg-white rounded-lg border-2 border-border/40 flex items-center justify-center shrink-0 shadow-sm">
                    <QrCode className="w-14 h-14 text-slate-200" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-sm font-semibold">{t('scanToAccess')}</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {t('scanDescription')}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Separator className="bg-border/60" />

          {/* Settings options list */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-foreground/80 px-1 block">
              {t('shareSettings')}
            </Label>

            <div className="space-y-2">
              {/* Share scope */}
              <button
                onClick={() => setCurrentView('scope')}
                className="w-full flex items-center justify-between gap-6 px-4 py-3.5 hover:bg-accent/60 rounded-lg transition-all group border border-transparent hover:border-border/40"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-muted/60 flex items-center justify-center shrink-0 group-hover:bg-background/80 transition-all shadow-sm">
                    <Settings className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                  </div>
                  <span className="text-sm font-medium">{t('shareScope')}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-muted-foreground/80 group-hover:text-foreground/70 transition-colors">
                    {shareScopeMap[shareScope]}
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/60 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* Password access */}
              <button
                onClick={() => setCurrentView('password')}
                className="w-full flex items-center justify-between gap-6 px-4 py-3.5 hover:bg-accent/60 rounded-lg transition-all group border border-transparent hover:border-border/40"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-muted/60 flex items-center justify-center shrink-0 group-hover:bg-background/80 transition-all shadow-sm">
                    <Lock className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                  </div>
                  <span className="text-sm font-medium">{t('passwordAccess')}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {passwordStatus === 'set' ? (
                    <Badge
                      variant="outline"
                      className="text-[10px] h-5 px-2 rounded-full border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30"
                    >
                      {t('passwordSet')}
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground/80 group-hover:text-foreground/70 transition-colors">
                      {t('passwordNotSet')}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-muted-foreground/60 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* Allow search */}
              <div className="flex items-center justify-between gap-6 px-4 py-3.5 hover:bg-accent/40 rounded-lg transition-all border border-transparent">
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="w-8 h-8 rounded-lg bg-muted/60 flex items-center justify-center shrink-0 shadow-sm">
                    <Search className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{t('allowSearch')}</div>
                    <div className="text-xs text-muted-foreground/80 mt-0.5">
                      {t('searchDescription')}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={allowSearch}
                  onCheckedChange={setAllowSearch}
                  className="shrink-0"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Closed share state
        <div className="px-8 py-16 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-muted/40 to-muted/20 flex items-center justify-center ring-1 ring-border/40">
            <Globe className="w-9 h-9 text-muted-foreground/60" />
          </div>
          <h3 className="text-base font-semibold mb-2">{t('shareClosedTitle')}</h3>
          <p className="text-sm text-muted-foreground/90 mb-8 max-w-[280px] mx-auto leading-relaxed">
            {t('shareClosedDesc')}
            <br />
            {t('shareClosedNote')}
          </p>
          <Button size="default" onClick={handleReopenPublicShare} className="h-10 px-8 shadow-sm">
            <Globe className="w-4 h-4 mr-2" />
            {t('reopenShare')}
          </Button>
        </div>
      )}

      {/* Bottom action area */}
      {isPublicShare && (
        <>
          <Separator className="bg-border/60" />
          <div className="px-8 py-4 bg-muted/20">
            <Dialog open={isCloseDialogOpen} onOpenChange={setIsCloseDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full h-9 text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all font-medium"
                >
                  {t('closePublicShare')}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[440px]">
                <DialogHeader>
                  <DialogTitle className="text-lg">{t('confirmCloseTitle')}</DialogTitle>
                  <DialogDescription className="pt-2 text-sm leading-relaxed">
                    {t('confirmCloseDesc')}
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter className="gap-2 sm:gap-2 mt-6">
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    className="h-10"
                    onClick={() => setIsCloseDialogOpen(false)}
                  >
                    {t('cancel')}
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="default"
                    className="h-10"
                    onClick={handleClosePublicShare}
                  >
                    {t('confirmClose')}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </>
      )}
    </>
  );

  // Share scope settings view
  const renderScopeView = () => (
    <>
      <div className="px-8 py-4 border-b flex items-center gap-3 bg-muted/20">
        <Button
          size="icon"
          variant="ghost"
          onClick={handleBackToMain}
          className="h-9 w-9 -ml-2 text-muted-foreground hover:text-foreground hover:bg-background/80"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold">{t('setShareScope')}</h3>
          <p className="text-xs text-muted-foreground/80 mt-0.5">{t('selectScope')}</p>
        </div>
      </div>

      <div className="px-8 py-6">
        <RadioGroup
          value={shareScope}
          onValueChange={(value) => handleSaveShareScope(value as ShareScope)}
          className="space-y-3"
        >
          {(Object.keys(shareScopeMap) as ShareScope[]).map((key) => (
            <Label
              key={key}
              htmlFor={key}
              className={cn(
                'flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-sm',
                shareScope === key
                  ? 'border-primary/60 bg-primary/5 shadow-sm ring-2 ring-primary/10'
                  : 'border-border/50 bg-muted/20 hover:bg-accent/40 hover:border-border',
              )}
            >
              <RadioGroupItem value={key} id={key} className="mt-1" />
              <div className="flex-1 space-y-1.5 min-w-0">
                <div className="text-sm font-semibold flex items-center gap-2">
                  {shareScopeMap[key]}
                  {shareScope === key && <Check className="w-4 h-4 text-primary shrink-0" />}
                </div>
                <div className="text-xs text-muted-foreground/90 leading-relaxed">
                  {scopeDescMap[key]}
                </div>
              </div>
            </Label>
          ))}
        </RadioGroup>
      </div>

      <div className="px-8 pb-6">
        <Button className="w-full h-10 shadow-sm" onClick={handleBackToMain}>
          {t('done')}
        </Button>
      </div>
    </>
  );

  // Password settings view
  const renderPasswordView = () => (
    <>
      <div className="px-8 py-4 border-b flex items-center gap-3 bg-muted/20">
        <Button
          size="icon"
          variant="ghost"
          onClick={handleBackToMain}
          className="h-9 w-9 -ml-2 text-muted-foreground hover:text-foreground hover:bg-background/80"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold">
            {passwordStatus === 'none' ? t('setPassword') : t('modifyPassword')}
          </h3>
          <p className="text-xs text-muted-foreground/80 mt-0.5">{t('passwordTip')}</p>
        </div>
      </div>

      <div className="px-8 py-6 space-y-6">
        <div className="space-y-5">
          <div className="space-y-2.5">
            <Label htmlFor="password" className="text-sm font-medium text-foreground/80">
              {t('setPassword')}
            </Label>
            <Input
              id="password"
              type="password"
              value={passwordValue}
              onChange={(e) => {
                setPasswordValue(e.target.value);
                setPasswordError('');
              }}
              placeholder={t('enterPassword')}
              className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:ring-primary/30"
            />
          </div>
          <div className="space-y-2.5">
            <Label htmlFor="confirm-password" className="text-sm font-medium text-foreground/80">
              {t('confirmPassword')}
            </Label>
            <Input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setPasswordError('');
              }}
              placeholder={t('confirmPassword')}
              className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:ring-primary/30"
            />
          </div>
          {passwordError && (
            <div className="flex items-start gap-2.5 text-sm text-destructive bg-destructive/10 px-4 py-3 rounded-lg border border-destructive/20">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="text-xs">{passwordError}</span>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-br from-blue-50/80 to-blue-100/40 dark:from-blue-950/30 dark:to-blue-900/20 border border-blue-200/60 dark:border-blue-800/40 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
            <div className="text-xs text-muted-foreground/90 space-y-2 leading-relaxed">
              {passwordHints.map((hint, index) => (
                <p key={index}>{hint}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          {passwordStatus === 'set' && (
            <Button
              variant="outline"
              className="flex-1 h-10 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50 shadow-sm"
              onClick={handleClearPassword}
            >
              {t('clearPassword')}
            </Button>
          )}
          <Button className="flex-1 h-10 shadow-sm" onClick={handleSavePassword}>
            {passwordStatus === 'none' ? t('savePassword') : t('updatePassword')}
          </Button>
        </div>
      </div>
    </>
  );

  return (
    <div className="w-full max-w-[680px] lg:max-w-[720px] bg-card text-card-foreground border border-border/60 rounded-2xl shadow-xl overflow-hidden transition-all duration-300">
      {currentView === 'main' && renderMainView()}
      {currentView === 'scope' && renderScopeView()}
      {currentView === 'password' && renderPasswordView()}
    </div>
  );
}
