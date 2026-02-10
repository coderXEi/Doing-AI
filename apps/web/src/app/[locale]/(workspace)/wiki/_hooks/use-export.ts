'use client';

import { BlockNoteEditor } from '@blocknote/core';
import { PDFExporter, pdfDefaultSchemaMappings } from '@blocknote/xl-pdf-exporter';
import { pdf } from '@react-pdf/renderer';
import { saveAs } from 'file-saver';
import { toast } from 'sonner';
import { useCallback } from 'react';
import * as Y from 'yjs';
import { HocuspocusProvider } from '@hocuspocus/provider';
import { useWikiStore } from '@/stores/wiki';
import { useUser } from '@/provider/workspace';
import { editorSchema } from '../_components/editor-schema';

export function useExportDocument() {
  const { editor: activeEditor, pageDetail } = useWikiStore();
  const user = useUser();

  const getEditorForExport = async (documentId?: string) => {
    // 1. 点击右侧编辑器顶部工具栏导出
    if (!documentId) {
      if (!activeEditor) throw new Error('No active editor and no document ID provided');
      return { editor: activeEditor };
    }

    // 2. 左侧边栏点击导出和当前打开文档一致
    if (activeEditor && pageDetail?.id === documentId) {
      return { editor: activeEditor };
    }

    // 3. 文档不激活，通过WebSocket获取内容
    try {
      const getUserToken = (): string => {
        const token = user?.token || localStorage.getItem('token');
        return token || '';
      };

      // Create YJS doc and Provider
      const yDoc = new Y.Doc();
      const provider = new HocuspocusProvider({
        url: process.env.NEXT_PUBLIC_COLLABORATE_WS_URL || '',
        name: `document-collaborate-${documentId}`,
        document: yDoc,
        token: getUserToken(),
        onAuthenticationFailed() {
          throw new Error('Authentication failed');
        },
        onDisconnect: () => {
          throw new Error('Disconnected from collaboration server');
        },
      });

      // Wait for sync
      await new Promise<void>((resolve, reject) => {
        const onSynced = () => {
          provider.off('synced', onSynced);
          resolve();
        };
        provider.on('synced', onSynced);
      });

      // Create temporary editor
      const tempEditor = BlockNoteEditor.create({
        schema: editorSchema,
        collaboration: {
          fragment: yDoc.getXmlFragment(`document-collaborate-${documentId}`),
          user: {
            ...user,
            name: user?.nickName,
          },
          // @ts-ignore
          provider,
        },
      });

      // 直接挂载到临时文本元素上，因为BlockNote/Tiptap在无head模式下可能无法处理协议更新，除非有视图或挂载
      // 不然无法获取到内容
      const tempContainer = document.createElement('div');
      tempEditor.mount(tempContainer);

      return {
        editor: tempEditor,
        cleanup: () => {
          // Destroy provider and editor
          tempEditor.unmount();
          provider.destroy();
          yDoc.destroy();
        },
      };
    } catch (error) {
      console.error('Failed to prepare editor for export:', error);
      throw error;
    }
  };

  const handleExportMarkdown = useCallback(
    async ({ documentId, title }: { documentId?: string; title?: string }) => {
      const toastId = toast.loading('Exporting Markdown...');

      try {
        const { editor, cleanup } = await getEditorForExport(documentId);

        const markdown = await editor.blocksToMarkdownLossy(editor.document as any);
        const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
        saveAs(blob, `${title || 'document'}.md`);
        toast.success('Markdown exported successfully', { id: toastId });
        cleanup?.();
      } catch (error) {
        toast.error('Failed to export Markdown', { id: toastId });
      }
    },
    [activeEditor],
  );

  const handleExportPDF = useCallback(
    async ({ documentId, title }: { documentId?: string; title?: string }) => {
      const toastId = toast.loading('Exporting PDF...');

      try {
        const { editor, cleanup } = await getEditorForExport(documentId);

        const exporter = new PDFExporter(editor.schema, pdfDefaultSchemaMappings);
        const pdfDocument = await exporter.toReactPDFDocument(editor.document);
        const blob = await pdf(pdfDocument).toBlob();
        saveAs(blob, `${title || 'document'}.pdf`);
        toast.success('PDF exported successfully', { id: toastId });
        cleanup?.();
      } catch (error) {
        console.error('Failed to export PDF:', error);
        toast.error('Failed to export PDF', { id: toastId });
      }
    },
    [activeEditor],
  );

  return { handleExportMarkdown, handleExportPDF };
}
