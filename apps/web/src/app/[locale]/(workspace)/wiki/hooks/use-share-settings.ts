import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  clearSharePassword,
  fetchShareSettings,
  setSharePassword,
  updateShareSettings,
} from '../services/share';
import type { ShareSettings, UpdateShareSettingsPayload } from '../types/share';

const shareSettingsKey = (documentId: string) => ['share-settings', documentId] as const;

const applyShareSettingsPatch = (
  settings: ShareSettings,
  patch: UpdateShareSettingsPayload,
): ShareSettings => ({
  ...settings,
  ...(patch.isPublic === undefined ? {} : { isPublic: patch.isPublic }),
  ...(patch.shareScope === undefined ? {} : { shareScope: patch.shareScope }),
});

interface UseShareSettingsOptions {
  documentId: string;
}

export const useShareSettings = ({ documentId }: UseShareSettingsOptions) => {
  const queryClient = useQueryClient();
  const queryKey = shareSettingsKey(documentId);

  const settingsQuery = useQuery({
    queryKey,
    queryFn: () => fetchShareSettings(documentId),
    enabled: !!documentId,
    retry: false,
  });
  // useMutation 用于 修改状态post patch  update  delete  与useQuery查询
  const settingsMutation = useMutation({
    // 异步任务，必须返回一个promise
    mutationFn: (patch: UpdateShareSettingsPayload) => updateShareSettings(documentId, patch),
    //  mutationFn 执行之前触发 是实现乐观更新的关键  返回值会传给onError 和onSettled
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey });

      const previous = queryClient.getQueryData<ShareSettings>(queryKey);

      if (previous) {
        queryClient.setQueryData<ShareSettings>(queryKey, (current) =>
          current ? applyShareSettingsPatch(current, patch) : current,
        );
      }

      return { previous };
    },
    onError: (_error, _patch, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: (settings) => {
      queryClient.setQueryData(queryKey, settings);
    },
  });

  const passwordMutation = useMutation({
    mutationFn: (password: string) => setSharePassword(documentId, password),
    onSuccess: () => {
      queryClient.setQueryData<ShareSettings>(queryKey, (current) =>
        current ? { ...current, passwordSet: true } : current,
      );
    },
  });

  const clearPasswordMutation = useMutation({
    mutationFn: () => clearSharePassword(documentId),
    onSuccess: () => {
      queryClient.setQueryData<ShareSettings>(queryKey, (current) =>
        current ? { ...current, passwordSet: false, passwordHint: null } : current,
      );
    },
  });

  const updateSettings = async (patch: UpdateShareSettingsPayload) => {
    try {
      await settingsMutation.mutateAsync(patch);
      return true;
    } catch {
      return false;
    }
  };

  const savePassword = async (password: string) => {
    try {
      await passwordMutation.mutateAsync(password);
      return true;
    } catch {
      return false;
    }
  };

  const removePassword = async () => {
    try {
      await clearPasswordMutation.mutateAsync();
      return true;
    } catch {
      return false;
    }
  };

  return {
    settings: settingsQuery.data,
    isLoading: settingsQuery.isPending,
    isError: settingsQuery.isError,
    refetch: settingsQuery.refetch,
    isUpdating: settingsMutation.isPending,
    isSavingPassword: passwordMutation.isPending,
    isClearingPassword: clearPasswordMutation.isPending,
    updateSettings,
    savePassword,
    removePassword,
  };
};
