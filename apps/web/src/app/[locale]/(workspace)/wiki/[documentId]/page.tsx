'use client';
import { useEffect, useMemo, useState } from 'react';
import { LoadingOutlined } from '@ant-design/icons';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { HocuspocusProvider } from '@hocuspocus/provider';
import { GitGraph, BookText, Star, MoreHorizontal, PanelRight } from 'lucide-react';
import { Spin, Segmented, Divider } from 'antd';
import * as Y from 'yjs';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

import * as api from '@/services/document';
import { debounce } from '@/utils/debounce';
import { queryClient } from '@/utils/query-client';

import { AvatarList } from '../_components/avatar-list';
import { DocEditor } from '../_components/editor';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { useUser } from '@/provider/workspace';

const Page = () => {
  const t = useTranslations('workspace.wiki');
  const params: any = useParams();
  const user = useUser();

  const documentId = params?.documentId;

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

  // 发布文档 mutation
  const publishMutation = useMutation({
    mutationFn: async () => {
      return await api.publishPage(documentId);
    },
    onSuccess: (data) => {
      const version = data.data?.version ?? 0;
      toast.success(t('publishSuccess', { version }));
      refetchPage();
      queryClient.invalidateQueries({ queryKey: ['pages'] });
    },
    onError: () => {
      toast.error(t('publishError'));
    },
  });

  const handlePublish = () => {
    publishMutation.mutate();
  };

  const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
  const [doc, setDoc] = useState<Y.Doc | null>(null);

  const [isProviderConnected, setIsProviderConnected] = useState(false);
  const [remoteUsers, setRemoteUsers] = useState<
    Map<number, { name: string; color: string; avatar?: string }>
  >(new Map());

  useEffect(() => {
    if (!documentId) return;

    // 获取用户认证 token
    const getUserToken = (): string => {
      const token = user.token || localStorage.getItem('token');
      return token || '';
    };

    const newDoc = new Y.Doc();
    const newProvider = new HocuspocusProvider({
      url: process.env.NEXT_PUBLIC_COLLABORATE_WS_URL || '',
      name: `document-collaborate-${documentId}`,
      document: newDoc,
      token: getUserToken(),
      onConnect: () => {
        console.warn('Connected to collaboration server');
        setIsProviderConnected(true);
      },
      onDisconnect: () => {
        console.warn('Disconnected from collaboration server');
        setIsProviderConnected(false);
      },
      onAuthenticated: () => {
        console.warn('Authentication successful');
      },
      onAuthenticationFailed: (error) => {
        console.error('Authentication failed:', error);
        setIsProviderConnected(false);
      },
      onAwarenessChange: ({ states }) => {
        if (!newProvider.awareness) return;
        // 过滤掉当前用户，只保留远程用户
        const users = new Map<number, { name: string; color: string; avatar?: string }>();
        for (const current of states) {
          const { clientId, user, cursor } = current;
          if (clientId === newProvider.awareness.clientID) {
            continue;
          }
          if (user) {
            users.set(clientId, user);
          }
        }
        /** 这里 不写 延迟会导致 加样式实效要点两次, 不知道为啥 */
        setTimeout(() => {
          setRemoteUsers(users);
        }, 500);
      },
    });

    setDoc(newDoc);
    setProvider(newProvider);

    return () => {
      newProvider.destroy();
      newDoc.destroy();
      setIsProviderConnected(false);
    };
  }, [documentId]);

  // 标题自动保存 - 800ms 防抖
  const handleTitleInput = useMemo(() => {
    return debounce(async (e: React.FormEvent<HTMLDivElement>) => {
      if (!page) {
        return;
      }
      const title = (e.target as HTMLDivElement).textContent || '';

      // 如果标题为空，不进行保存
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

  const loading = isPageLoading || !page || !doc || !provider || !isProviderConnected;

  return (
    <SidebarInset className="overflow-auto">
      <Spin
        spinning={loading}
        indicator={<LoadingOutlined spin />}
        size="large"
        className="min-h-screen flex items-center justify-center"
      >
        <header className="sticky top-0 z-40 bg-white dark:bg-neutral-900 flex flex-row justify-between items-center h-14 px-3 border-b border-neutral-200 dark:border-neutral-700">
          <div className="flex flex-row items-center gap-4 flex-1 min-w-0">
            <div className="flex flex-row items-center gap-2 flex-1 min-w-0">
              <Segmented
                styles={{
                  label: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  },
                }}
                options={[
                  {
                    value: 'Document',
                    icon: (
                      <BookText
                        size={20}
                        className="text-neutral-600 dark:text-neutral-400"
                        strokeWidth={1.25}
                      />
                    ),
                  },
                  {
                    value: 'Kanban',
                    icon: (
                      <GitGraph
                        size={20}
                        className="text-neutral-600 dark:text-neutral-400"
                        strokeWidth={1.25}
                      />
                    ),
                  },
                ]}
              />
              <div
                className="font-semibold text-neutral-900 dark:text-neutral-100 truncate"
                title={page?.title}
              >
                {page?.title}
              </div>
              <Button size="sm" variant="ghost" className="w-8 h-8 p-0">
                <Star className="w-4 h-4 text-neutral-400 dark:text-neutral-500" />
              </Button>
              <Button size="sm" variant="ghost" className="w-8 h-8 p-0">
                <MoreHorizontal className="w-4 h-4 text-neutral-400 dark:text-neutral-500" />
              </Button>
            </div>
          </div>

          <div className="flex flex-row items-center gap-3 shrink-0">
            {remoteUsers && <AvatarList remoteUsers={remoteUsers} />}
            <Button size="sm" variant="secondary" onClick={handlePublish}>
              {t('shareButton')}
            </Button>
            <Button size="sm" onClick={handlePublish}>
              {publishMutation.isPending ? (
                <>
                  <span className="animate-spin">⏳</span>
                  {t('publishing')}
                </>
              ) : (
                <>{t('publishButton')}</>
              )}
            </Button>
            <div className="flex items-center ">
              <Divider vertical />
              <Button size="sm" variant="ghost" className="w-8 h-8 p-0">
                <PanelRight className="w-6 h-6 text-neutral-400 dark:text-neutral-500" />
              </Button>
            </div>
          </div>
        </header>
        <div className="w-full max-w-5xl mx-auto min-h-screen px-4 sm:px-6 lg:px-8">
          {!loading && (
            <>
              <h1
                className="flex flex-row items-center gap-4 py-8 sm:py-12 text-3xl sm:text-4xl font-bold"
                style={{
                  marginBottom: 0,
                  padding: '48px 54px 16px',
                }}
              >
                {page?.icon && <span className="text-4xl">{page.icon}</span>}
                <div
                  contentEditable
                  className="flex-1 outline-none rounded px-2 -mx-2 transition-all"
                  onInput={handleTitleInput}
                  dangerouslySetInnerHTML={{ __html: page?.title ?? '' }}
                />
              </h1>
              <DocEditor
                key={page?.id}
                pageId={page.id}
                doc={doc!}
                provider={provider!}
                remoteUsers={remoteUsers}
              />
            </>
          )}
        </div>
      </Spin>
    </SidebarInset>
  );
};

export default Page;
