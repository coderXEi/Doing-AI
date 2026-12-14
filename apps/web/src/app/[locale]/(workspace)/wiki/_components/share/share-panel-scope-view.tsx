'use client';

import { Check, ChevronLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import type { ShareScope } from '../../types/share';

interface SharePanelScopeViewProps {
  draftScope: ShareScope;
  isUpdating: boolean;
  shareScopeLabel: Record<ShareScope, string>;
  shareScopeDescription: Record<ShareScope, string>;
  onSelectScope: (scope: ShareScope) => void;
  onCancel: () => void;
  onConfirm: () => void;
  t: (key: string) => string;
}

export const SharePanelScopeView = ({
  draftScope,
  isUpdating,
  shareScopeLabel,
  shareScopeDescription,
  onSelectScope,
  onCancel,
  onConfirm,
  t,
}: SharePanelScopeViewProps) => (
  <>
    <div className="px-5 py-3.5 border-b flex items-center gap-3 bg-muted/20">
      <Button
        size="icon"
        variant="ghost"
        onClick={onCancel}
        className="h-8 w-8 -ml-1.5 text-muted-foreground hover:text-foreground hover:bg-background/80"
      >
        <ChevronLeft className="w-4 h-4" />
      </Button>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold">{t('setShareScope')}</h3>
        <p className="text-[11px] text-muted-foreground/80">{t('selectScope')}</p>
      </div>
    </div>

    <div className="px-5 py-5">
      <RadioGroup
        value={draftScope}
        disabled={isUpdating}
        onValueChange={(value) => onSelectScope(value as ShareScope)}
        className="space-y-2.5"
      >
        {(Object.keys(shareScopeLabel) as ShareScope[]).map((key) => (
          <Label
            key={key}
            htmlFor={key}
            className={cn(
              'flex items-start gap-3.5 p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-sm',
              draftScope === key
                ? 'border-primary/60 bg-primary/5 shadow-sm ring-1 ring-primary/10'
                : 'border-border/50 bg-muted/20 hover:bg-accent/40 hover:border-border',
              isUpdating && 'cursor-not-allowed opacity-60',
            )}
          >
            <RadioGroupItem value={key} id={key} className="mt-0.5" />
            <div className="flex-1 space-y-1 min-w-0">
              <div className="text-sm font-medium flex items-center gap-2">
                {shareScopeLabel[key]}
                {draftScope === key && <Check className="w-4 h-4 text-primary shrink-0" />}
              </div>
              <div className="text-xs text-muted-foreground/90 leading-relaxed">
                {shareScopeDescription[key]}
              </div>
            </div>
          </Label>
        ))}
      </RadioGroup>
    </div>

    <div className="px-5 pb-5">
      <Button className="w-full h-9 text-sm shadow-sm" disabled={isUpdating} onClick={onConfirm}>
        {t('done')}
      </Button>
    </div>
  </>
);
