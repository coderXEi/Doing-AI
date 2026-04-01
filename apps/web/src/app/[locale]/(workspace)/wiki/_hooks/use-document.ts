'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useEffectEvent } from 'react';
import type { BlockNoteEditor } from '@blocknote/core';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { HocuspocusProvider } from '@hocuspocus/provider';
import * as Y from 'yjs';
import dayjs from 'dayjs';
import { getToken } from '@/utils/request';

import { useWikiStore } from '@/stores/wiki';
import { debounce } from '@/utils/debounce';
import { useExportDocument } from './use-export';

interface UseDocumentOptions {
  documentId?: string;
  user: any;
}

export function useDocument({ documentId, user }: UseDocumentOptions) {
  const t = useTranslations('workspace.wiki');
  const {
    pageDetail,
    loading,
    loadPageDetail,
    publishPage,
    updatePage,
    saveDocumentContent,
    editor,
    setEditor,
  } = useWikiStore();
  const page = pageDetail && (!documentId || pageDetail.id === documentId) ? pageDetail : null;

  useEffect(() => {
    if (documentId) {
      loadPageDetail(documentId);
    }
    return () => {
      // 页面销毁时，清空 editor
      setEditor(null);
    };
  }, [documentId, loadPageDetail]);

  const handlePublish = useCallback(async () => {
    if (!documentId) return;
    const payload = await publishPage(documentId);
    if (payload?.version !== undefined) {
      toast.success(t('publishSuccess', { version: payload.version }));
      return;
    }
    toast.error(t('publishError'));
  }, [documentId, publishPage, t]);

  const saveContentRef = useRef<ReturnType<typeof debounce> | null>(null);
  const lastSavedContentRef = useRef<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<{
    status: 'saving' | 'saved';
    savedAt?: string;
  } | null>(null);

  const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
  const [doc, setDoc] = useState<Y.Doc | null>(null);
  const [isProviderConnected, setIsProviderConnected] = useState(false);
  const [remoteUsers, setRemoteUsers] = useState<
    Map<number, { name: string; color: string; avatar?: string }>
  >(new Map());

  useEffect(() => {
    if (!documentId) return;
    const newDoc = new Y.Doc();
    const newProvider = new HocuspocusProvider({
      url: process.env.NEXT_PUBLIC_COLLABORATE_WS_URL || '',
      name: `document-collaborate-${documentId}`,
      document: newDoc,
      token: getToken(),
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
  }, [documentId, user?.token]);

  const serializeContent = useCallback((content: any) => {
    try {
      return JSON.stringify(content);
    } catch (error) {
      console.error('Failed to serialize document content:', error);
      return null;
    }
  }, []);

  const saveContent = useCallback(
    async (content: any, reason: 'auto' | 'shortcut') => {
      if (!content || !documentId) return;
      const serialized = serializeContent(content);
      if (!serialized) return;
      if (serialized === lastSavedContentRef.current) {
        return;
      }

      if (reason === 'auto') {
        setSaveStatus({ status: 'saving' });
      }

      try {
        const payload = await saveDocumentContent(documentId, content);
        lastSavedContentRef.current = serialized;
        setSaveStatus({ status: 'saved', savedAt: payload?.savedAt });
        if (reason === 'shortcut') {
          toast.success(t('titleSaveSuccess'));
        }
      } catch (error) {
        console.error('Failed to save document content:', error);
      }
    },
    [documentId, saveDocumentContent, serializeContent, t],
  );

  useEffect(() => {
    saveContentRef.current = debounce(async (content: any) => {
      await saveContent(content, 'auto');
    }, 1000);

    return () => {
      saveContentRef.current = null;
    };
  }, [saveContent]);

  useEffect(() => {
    if (!editor) return;

    const initialContent = serializeContent(editor.document);
    if (initialContent) {
      lastSavedContentRef.current = initialContent;
    }

    const handleChange = () => {
      const content = editor.document;
      if (saveContentRef.current && content) {
        saveContentRef.current(content);
      }
    };

    editor.onEditorContentChange(handleChange);
  }, [editor, serializeContent]);

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!editor) return;
    const isSaveKey = event.key === 's' || event.key === 'S';
    if (!isSaveKey) return;
    if (!event.metaKey && !event.ctrlKey) return;
    event.preventDefault();
    saveContent(editor.document, 'shortcut');
  });

  useEffect(() => {
    if (!editor) return;
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [editor, handleKeyDown]);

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

      setSaveStatus({ status: 'saving' });
      const updated = await updatePage({
        id: page.id,
        title: title.trim(),
      });
      if (updated !== undefined) {
        setSaveStatus({ status: 'saved', savedAt: updated?.updateTime ?? undefined });
        return;
      }
      console.error('Failed to auto-save title');
    }, 800);
  }, [page, updatePage]);

  const handleIconChange = useMemo(() => {
    return async (icon: string) => {
      if (!page) return;

      setSaveStatus({ status: 'saving' });
      const updated = await updatePage({
        id: page.id,
        icon,
      });
      if (updated !== undefined) {
        setSaveStatus({ status: 'saved', savedAt: updated?.updateTime ?? undefined });
        return;
      }
      console.error('Failed to update icon');
    };
  }, [page, updatePage]);

  const saveStatusText = useMemo(() => {
    if (!saveStatus) return null;
    if (saveStatus.status === 'saving') {
      return '自动保存中...';
    }
    const timeText = saveStatus.savedAt
      ? dayjs(saveStatus.savedAt).isValid()
        ? dayjs(saveStatus.savedAt).format('HH:mm:ss')
        : saveStatus.savedAt
      : '';
    return timeText ? `已保存 ${timeText}` : null;
  }, [saveStatus]);

  return {
    page,
    loading,
    updatePage,
    handlePublish,
    editor,
    setEditor,
    saveStatusText,
    handleTitleInput,
    handleIconChange,
    provider,
    doc,
    isProviderConnected,
    remoteUsers,
  };
}
