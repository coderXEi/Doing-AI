'use client';
import { useEffect, useMemo, useState } from 'react';

import { useQuery, useMutation } from '@tanstack/react-query';
import { useRouter, useParams } from 'next/navigation';
import { HocuspocusProvider } from '@hocuspocus/provider';
import * as Y from 'yjs';
import '@blocknote/shadcn/style.css';
import { toast } from 'sonner';

import * as api from '@/services/document';
import { debounce } from '@/utils/debounce';
import { queryClient } from '@/utils/query-client';

import { AvatarList } from '@/components/document/avatar-list';
import { DocEditor } from '@/components/document/editor';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Upload, CheckCircle } from 'lucide-react';

const Page = () => {
  const params: any = useParams();
  const documentId = params?.documentId;

  const { data: page, refetch: refetchPage } = useQuery({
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
      toast.success(`文档已发布，当前版本: v${data.data.version}`);
      refetchPage();
      queryClient.invalidateQueries({ queryKey: ['pages'] });
    },
    onError: () => {
      toast.error('发布失败，请重试');
    },
  });

  const handlePublish = () => {
    publishMutation.mutate();
  };

  const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
  const [doc, setDoc] = useState<Y.Doc | null>(null);

  useEffect(() => {
    if (!documentId) return;

    // 获取用户认证 token
    const getUserToken = (): string => {
      // 方式1: 从 localStorage 获取
      const token = localStorage.getItem('auth-token');
      // 方式2: 从 cookies 获取
      // const token = document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];
      // 方式3: 临时使用固定 token 用于测试
      return token || 'valid-test-token';
    };

    const newDoc = new Y.Doc();
    const newProvider = new HocuspocusProvider({
      url: process.env.NEXT_PUBLIC_COLLABORATE_WS_URL || '',
      name: `document-collaborate-${documentId}`, // 使用新的命名格式
      document: newDoc,
      // 传递认证 token
      token: getUserToken(),
      // 可选：添加连接回调
      onConnect: () => {
        console.log('Connected to collaboration server');
      },
      onDisconnect: () => {
        console.log('Disconnected from collaboration server');
      },
      onAuthenticated: () => {
        console.log('Authentication successful');
      },
      onAuthenticationFailed: (error) => {
        console.error('Authentication failed:', error);
      },
    });

    setDoc(newDoc);
    setProvider(newProvider);

    return () => {
      newProvider.destroy();
      newDoc.destroy();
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

  return (
    <SidebarInset>
      <header className="flex flex-row justify-between items-center h-[52px] px-[16px] border-b border-b-zinc-100">
        <div className="flex flex-row items-center gap-2">
          <SidebarTrigger />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <div className="flex flex-row flex-auto items-center text-sm">
            {page?.icon && <span className="mr-2">{page.icon}</span>}
            <p
              className="overflow-hidden whitespace-nowrap max-w-[300px] text-ellipsis"
              title={page?.title}
            >
              {page?.title}
            </p>
          </div>
        </div>
        <div className="flex flex-row items-center gap-4">
          {remoteUsers && <AvatarList remoteUsers={remoteUsers} />}
          {page?.version && <span className="text-xs text-muted-foreground">v{page.version}</span>}
          <Button
            size="sm"
            variant="outline"
            onClick={handlePublish}
            disabled={publishMutation.isPending}
            className="flex items-center gap-1"
          >
            {publishMutation.isPending ? (
              <>
                <span className="animate-spin">⏳</span>
                发布中...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                发布
              </>
            )}
          </Button>
        </div>
      </header>
      <div className="w-[80%] mx-auto">
        <h1 className="flex flex-row py-12 px-[54px] leading-[3.25rem] text-4xl font-bold">
          {page?.icon && <span className="mr-4">{page.icon}</span>}
          <div
            contentEditable
            className="inline-block flex-1 outline-none"
            onInput={handleTitleInput}
            dangerouslySetInnerHTML={{ __html: page?.title ?? '' }}
          />
        </h1>
        {page?.id && doc && provider && (
          <DocEditor key={page?.id} pageId={page.documentId} doc={doc} provider={provider} />
        )}
      </div>
    </SidebarInset>
  );
};

export default Page;
