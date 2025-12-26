'use client';
import { useEffect, useMemo, useState } from 'react';
import { LoadingOutlined } from '@ant-design/icons';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { HocuspocusProvider } from '@hocuspocus/provider';
import { Upload } from 'lucide-react';
import { Spin } from 'antd';
import * as Y from 'yjs';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

import * as api from '@/services/document';
import { debounce } from '@/utils/debounce';
import { queryClient } from '@/utils/query-client';

import { AvatarList } from '@/components/document/avatar-list';
import { DocEditor } from '@/components/document/editor';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import '@blocknote/shadcn/style.css';

const Page = () => {
  const t = useTranslations('workspace.wiki');
  const params: any = useParams();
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
      toast.success(t('publishSuccess', { version: data.data.version }));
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

  useEffect(() => {
    if (!documentId) return;

    // 获取用户认证 token
    const getUserToken = (): string => {
      const token = localStorage.getItem('auth-token');
      return token || 'valid-test-token';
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
    });

    setDoc(newDoc);
    setProvider(newProvider);

    return () => {
      newProvider.destroy();
      newDoc.destroy();
      setIsProviderConnected(false);
    };
  }, [documentId]);

  const [remoteUsers, setRemoteUsers] = useState<Map<number, { name: string; color: string }>>();

  // 标题自动保存 - 800ms 防抖
  const handleTitleInput = useMemo(() => {
    return debounce((e: React.FormEvent<HTMLDivElement>) => {
      if (!page) {
        return;
      }
      const title = (e.target as HTMLDivElement).textContent;
      api.updatePage({
        documentId: page?.documentId,
        title,
      });
      queryClient.invalidateQueries({ queryKey: ['pages'] });
    }, 800);
  }, [page]);

  useEffect(() => {
    if (!provider) return;

    const changeHandler = () => {
      if (!provider.awareness) return;
      const states = provider.awareness.getStates();
      const users = new Map<number, { name: string; color: string }>();
      const cursors = new Map<
        number,
        { x: number; y: number; windowSize: { width: number; height: number } }
      >();
      for (const [key, value] of states) {
        if (key === provider.awareness.clientID) {
          continue;
        }
        users.set(key, value.user);
        cursors.set(key, value.cursor);
      }
      // Update state asynchronously to avoid calling setState synchronously during render phase
      // eslint-disable-next-line react-web-api/no-leaked-timeout
      setTimeout(() => {
        setRemoteUsers(users);
      }, 0);
    };
    if (!provider.awareness) return;

    provider.awareness.on('change', changeHandler);

    return () => {
      if (!provider.awareness) return;
      provider.awareness.off('change', changeHandler);
    };
  }, [provider]);

  const loading = isPageLoading || !page || !doc || !provider || !isProviderConnected;

  return (
    <SidebarInset>
      <Spin
        spinning={loading}
        indicator={<LoadingOutlined spin />}
        size="large"
        className="min-h-screen flex items-center justify-center"
      >
        <header className="sticky top-0 z-40 bg-white flex flex-row justify-between items-center h-16 px-4 border-b border-b-slate-200 gap-4">
          <div className="flex flex-row items-center gap-3 flex-1 min-w-0">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-6" />
            <div className="flex flex-row items-center gap-2 flex-1 min-w-0">
              {page?.icon && <span className="text-lg shrink-0">{page.icon}</span>}
              <div className="text-sm font-medium truncate" title={page?.title}>
                {page?.title}
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center gap-3 shrink-0">
            {remoteUsers && <AvatarList remoteUsers={remoteUsers} />}
            {page?.version && (
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {t('version', { version: page.version })}
              </span>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={handlePublish}
              disabled={publishMutation.isPending}
              className="flex items-center gap-1 whitespace-nowrap"
            >
              {publishMutation.isPending ? (
                <>
                  <span className="animate-spin">⏳</span>
                  {t('publishing')}
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  {t('publishButton')}
                </>
              )}
            </Button>
          </div>
        </header>
        <div className="w-full max-w-5xl mx-auto min-h-screen px-4 sm:px-6 lg:px-8">
          {!loading && (
            <>
              <h1 className="flex flex-row items-center gap-4 py-8 sm:py-12 text-3xl sm:text-4xl font-bold">
                {page?.icon && <span className="text-4xl">{page.icon}</span>}
                <div
                  contentEditable
                  className="flex-1 outline-none rounded px-2 -mx-2 transition-all"
                  onInput={handleTitleInput}
                  dangerouslySetInnerHTML={{ __html: page?.title ?? '' }}
                />
              </h1>
              <DocEditor key={page?.id} pageId={page.documentId} doc={doc!} provider={provider!} />
            </>
          )}
        </div>
      </Spin>
    </SidebarInset>
  );
};

export default Page;
