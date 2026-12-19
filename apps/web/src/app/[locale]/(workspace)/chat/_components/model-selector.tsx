'use client';

import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { AvailableProvider, ModelSelection } from '@/services/provider';

interface ModelSelectorProps {
  providers: AvailableProvider[];
  selected: ModelSelection | null;
  loading?: boolean;
  saving?: boolean;
  onChange: (next: { provider: string; model: string }) => void;
}

export default function ModelSelector({
  providers,
  selected,
  loading = false,
  saving = false,
  onChange,
}: ModelSelectorProps) {
  const t = useTranslations('workspace.chat');

  const pillClassName =
    'flex h-7 items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-2.5 text-[10px] font-medium text-gray-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-300';

  if (loading) {
    return (
      <span className={cn(pillClassName, 'max-w-[180px]')}>
        <Loader2 className="h-3 w-3 animate-spin text-gray-400" />
        <span className="truncate">{t('modelSelector.loading')}</span>
      </span>
    );
  }

  if (!providers.length) {
    return (
      <span className={cn(pillClassName, 'max-w-[180px] text-gray-400')}>
        <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
        <span className="truncate">{t('modelSelector.noModels')}</span>
      </span>
    );
  }

  const value = selected ? `${selected.provider}::${selected.model}` : undefined;

  return (
    <Select
      value={value}
      disabled={saving}
      onValueChange={(nextValue) => {
        const separatorIndex = nextValue.indexOf('::');
        if (separatorIndex < 0) return;
        onChange({
          provider: nextValue.slice(0, separatorIndex),
          model: nextValue.slice(separatorIndex + 2),
        });
      }}
    >
      <SelectTrigger
        className={cn(
          pillClassName,
          'w-auto min-w-[110px] max-w-[220px] gap-1.5 py-0 shadow-none data-[size=default]:h-7 [&>svg]:size-3',
        )}
      >
        <span
          className={cn(
            'h-1.5 w-1.5 shrink-0 rounded-full ring-2',
            selected
              ? 'bg-emerald-400 ring-emerald-400/20'
              : 'bg-gray-300 ring-gray-300/20 dark:bg-gray-600',
          )}
        />
        <SelectValue placeholder={t('modelSelector.placeholder')} />
        {saving && <Loader2 className="h-3 w-3 animate-spin" />}
      </SelectTrigger>
      <SelectContent className="max-h-80">
        {providers.map((provider) => (
          <SelectGroup key={provider.provider}>
            <SelectLabel className="flex items-center justify-between gap-3">
              <span>{provider.name}</span>
              {provider.hasApiKey === false && (
                <span className="text-[10px] font-normal text-amber-500">
                  {t('modelSelector.noApiKey')}
                </span>
              )}
            </SelectLabel>
            {provider.models.map((model) => (
              <SelectItem
                key={`${provider.provider}::${model.modelId}`}
                value={`${provider.provider}::${model.modelId}`}
              >
                <span className="truncate">{model.displayName || model.modelId}</span>
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}
