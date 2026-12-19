'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { fetchAvailableModels, updateModelPreference } from '@/services/provider';
import type { AvailableProvider, ModelSelection } from '@/services/provider';

export const useModelSelection = () => {
  const t = useTranslations('workspace.chat');
  const queryClient = useQueryClient();
  const [selection, setSelection] = useState<ModelSelection | null>(null);
  const [saving, setSaving] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['ai-available-models'],
    queryFn: fetchAvailableModels,
    staleTime: 60_000,
    retry: 1,
  });

  const providers: AvailableProvider[] = data?.data?.providers || [];
  const serverSelected = data?.data?.selected || null;

  const available = useMemo(
    () =>
      providers.flatMap((provider) =>
        provider.models.map((model) => ({
          provider: provider.provider,
          model: model.modelId,
          displayName: model.displayName || model.modelId,
        })),
      ),
    [providers],
  );

  const availableKey = available.map((item) => `${item.provider}::${item.model}`).join('|');
  const serverSelectedKey = serverSelected
    ? `${serverSelected.provider}::${serverSelected.model}`
    : '';

  useEffect(() => {
    setSelection((previous) => {
      const isAvailable = (candidate: ModelSelection | null) =>
        !!candidate &&
        available.some(
          (item) => item.provider === candidate.provider && item.model === candidate.model,
        );

      if (isAvailable(previous)) return previous;
      if (isAvailable(serverSelected)) {
        return {
          provider: serverSelected!.provider,
          model: serverSelected!.model,
          temperature: serverSelected!.temperature ?? null,
        };
      }
      const first = available[0];
      return first ? { provider: first.provider, model: first.model, temperature: null } : null;
    });
    // The serialized keys avoid re-running when the query returns an equivalent list.
  }, [availableKey, serverSelectedKey]);

  const selectModel = async (next: { provider: string; model: string }) => {
    if (selection?.provider === next.provider && selection?.model === next.model) return;

    const previous = selection;
    setSelection({ ...next, temperature: previous?.temperature ?? null });
    setSaving(true);
    try {
      await updateModelPreference({
        provider: next.provider,
        model: next.model,
        temperature: previous?.temperature ?? undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['ai-available-models'] });
    } catch (error: any) {
      setSelection(previous);
      toast.error(error?.msg || t('modelSelector.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const selectedOption =
    available.find(
      (item) => item.provider === selection?.provider && item.model === selection?.model,
    ) || null;

  return {
    providers,
    selection,
    selectedOption,
    loading: isLoading,
    saving,
    error: isError,
    selectModel,
  };
};
