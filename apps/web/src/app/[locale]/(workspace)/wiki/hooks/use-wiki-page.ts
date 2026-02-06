import { useMemo } from 'react';
import type { FormEvent } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import * as api from '@/services/document';
import { debounce } from '@/utils/debounce';
import { queryClient } from '@/utils/query-client';

type UseWikiPageOptions = {
  documentId?: string;
  t: (key: string, values?: Record<string, string | number>) => string;
};

export const useWikiPage = ({ documentId, t }: UseWikiPageOptions) => {
  const {
    data: page,
    refetch: refetchPage,
    isLoading: isPageLoading,
  } = useQuery({
    queryKey: ['pageInfo', documentId],
    queryFn: async () => {
      if (!documentId) {
        return;
      }
      return (await api.fetchPageDetail(documentId)).data;
    },
    enabled: !!documentId,
  });

  const publishMutation = useMutation({
    mutationFn: async () => {
      if (!documentId) {
        return;
      }
      return await api.publishPage(documentId);
    },
    onSuccess: (data) => {
      const version = data?.data?.version ?? 0;
      toast.success(t('publishSuccess', { version }));
      refetchPage();
      queryClient.invalidateQueries({ queryKey: ['pages'] });
    },
    onError: () => {
      toast.error(t('publishError'));
    },
  });

  const handleTitleInput = useMemo(() => {
    return debounce(async (e: FormEvent<HTMLDivElement>) => {
      if (!page) {
        return;
      }
      const title = (e.target as HTMLDivElement).textContent || '';

      if (!title.trim()) {
        return;
      }

      try {
        await api.updatePage({
          id: page.id,
          title: title.trim(),
        });
        toast.success(t('titleSaveSuccess'));
        queryClient.invalidateQueries({ queryKey: ['pages'] });
      } catch (error) {
        console.error('Failed to update title:', error);
        toast.error(t('titleSaveError'));
      }
    }, 800);
  }, [page, t]);

  return {
    page,
    refetchPage,
    isPageLoading,
    publishMutation,
    handleTitleInput,
  };
};
