'use client';

import { Check, ChevronRight, Copy, Globe, Link2, Lock, QrCode, Settings } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { ShareScope } from '../../types/share';

interface SharePanelMainViewProps {
  shareLink: string;
  isPublicShare: boolean;
  shareScope: ShareScope;
  passwordSet: boolean;
  showQrCode: boolean;
  isCopied: boolean;
  isUpdating: boolean;
  shareScopeLabel: Record<ShareScope, string>;
  statusDescription: string;
  onCopyLink: () => void;
  onToggleQrCode: () => void;
  onOpenScope: () => void;
  onOpenPassword: () => void;
  onConfirmClosePublicShare: () => void;
  onReopenPublicShare: () => void;
  t: (key: string) => string;
}

export const SharePanelMainView = ({
  shareLink,
  isPublicShare,
  shareScope,
  passwordSet,
  showQrCode,
  isCopied,
  isUpdating,
  shareScopeLabel,
  statusDescription,
  onCopyLink,
  onToggleQrCode,
  onOpenScope,
  onOpenPassword,
  onConfirmClosePublicShare,
  onReopenPublicShare,
  t,
}: SharePanelMainViewProps) => (
  <>
    <div className="px-5 py-4 bg-gradient-to-b from-muted/40 via-muted/20 to-transparent border-b border-border/60">
      <div className="flex items-center gap-3.5">
        <div
          className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all shadow-sm',
            isPublicShare
              ? 'bg-gradient-to-br from-emerald-400/20 to-emerald-600/20 text-emerald-600 dark:text-emerald-500 ring-1 ring-emerald-500/20'
              : 'bg-muted/60 text-muted-foreground ring-1 ring-border/50',
          )}
        >
          <Globe className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="text-sm font-semibold tracking-tight">
              {isPublicShare ? t('publicShare') : t('shareClosed')}
            </h3>
            {isPublicShare && (
              <Badge
                variant="secondary"
                className="text-[10px] h-4 px-1.5 rounded-full font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-500 border-emerald-500/20"
              >
                {t('shareEnabled')}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground/90">{statusDescription}</p>
        </div>
      </div>
    </div>

    {isPublicShare ? (
      <div className="px-5 py-5 space-y-5">
        <div className="space-y-2.5">
          <Label className="text-xs font-medium flex items-center gap-1.5 text-foreground/80">
            <Link2 className="w-3.5 h-3.5" />
            {t('shareLink')}
          </Label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                value={shareLink}
                readOnly
                className="pr-20 bg-muted/40 hover:bg-muted/60 transition-all font-mono text-xs h-9 border-muted-foreground/20 focus-visible:ring-primary/30"
              />
              <div className="absolute right-1 top-1/2 -translate-y-1/2 flex gap-0.5">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-background/80"
                  onClick={onCopyLink}
                  title={t('copyLink')}
                >
                  {isCopied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-background/80"
                  onClick={onToggleQrCode}
                  title={t('qrCode')}
                >
                  <QrCode className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>

          {showQrCode && (
            <div className="p-4 bg-gradient-to-br from-muted/30 to-muted/10 rounded-lg border border-border/60 mt-2 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 bg-white rounded-lg border-2 border-border/40 flex items-center justify-center shrink-0 shadow-sm">
                  <QrCode className="w-12 h-12 text-slate-200" />
                </div>
                <div className="space-y-1">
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

        <div className="space-y-2.5">
          <Label className="text-xs font-medium text-foreground/80 px-0 block">
            {t('shareSettings')}
          </Label>

          <div className="space-y-1">
            <button
              type="button"
              onClick={onOpenScope}
              disabled={isUpdating}
              className="w-full h-12 flex items-center justify-between px-3 hover:bg-accent/60 rounded-lg transition-all group border border-transparent hover:border-border/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-muted/60 flex items-center justify-center shrink-0 group-hover:bg-background/80 transition-all">
                  <Settings className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                </div>
                <span className="text-sm font-medium">{t('shareScope')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground group-hover:text-foreground/70 transition-colors">
                  {shareScopeLabel[shareScope]}
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground/50 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenPassword}
              disabled={isUpdating}
              className="w-full h-12 flex items-center justify-between px-3 hover:bg-accent/60 rounded-lg transition-all group border border-transparent hover:border-border/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-muted/60 flex items-center justify-center shrink-0 group-hover:bg-background/80 transition-all">
                  <Lock className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                </div>
                <span className="text-sm font-medium">{t('passwordAccess')}</span>
              </div>
              <div className="flex items-center gap-2">
                {passwordSet ? (
                  <Badge
                    variant="outline"
                    className="text-[10px] h-5 px-2 rounded-full border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30"
                  >
                    {t('passwordSet')}
                  </Badge>
                ) : (
                  <span className="text-xs text-muted-foreground group-hover:text-foreground/70 transition-colors">
                    {t('passwordNotSet')}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-muted-foreground/50 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          </div>
        </div>
      </div>
    ) : (
      <div className="px-8 py-14 text-center">
        <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-gradient-to-br from-muted/40 to-muted/20 flex items-center justify-center ring-1 ring-border/40">
          <Globe className="w-8 h-8 text-muted-foreground/60" />
        </div>
        <h3 className="text-sm font-semibold mb-1.5">{t('shareClosedTitle')}</h3>
        <p className="text-xs text-muted-foreground/90 mb-6 max-w-[280px] mx-auto leading-relaxed">
          {t('shareClosedDesc')}
          <br />
          {t('shareClosedNote')}
        </p>
        <Button
          size="sm"
          onClick={onReopenPublicShare}
          disabled={isUpdating}
          className="h-9 px-6 shadow-sm"
        >
          <Globe className="w-4 h-4 mr-1.5" />
          {t('reopenShare')}
        </Button>
      </div>
    )}

    {isPublicShare && (
      <>
        <Separator className="bg-border/60" />
        <div className="px-5 py-3 bg-muted/20">
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                disabled={isUpdating}
                className="w-full h-8 text-xs text-destructive bg-destructive/10 hover:bg-destructive/15 transition-all font-medium"
              >
                {t('closePublicShare')}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[400px]">
              <DialogHeader>
                <DialogTitle className="text-base">{t('confirmCloseTitle')}</DialogTitle>
                <DialogDescription className="pt-2 text-sm leading-relaxed">
                  {t('confirmCloseDesc')}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="gap-2 sm:gap-2 mt-4">
                <DialogClose asChild>
                  <Button type="button" variant="outline" size="sm" className="h-9">
                    {t('cancel')}
                  </Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="h-9"
                    onClick={onConfirmClosePublicShare}
                  >
                    {t('confirmClose')}
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </>
    )}
  </>
);
