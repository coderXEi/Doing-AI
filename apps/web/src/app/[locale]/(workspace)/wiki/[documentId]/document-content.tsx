'use client';

import { useState } from 'react';
import type { BlockNoteEditor } from '@blocknote/core';
import { LoadingOutlined } from '@ant-design/icons';
import {
  GitGraph,
  BookText,
  Star,
  MoreHorizontal,
  PanelRight,
  FileText,
  Download,
} from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Spin, Segmented, Divider } from 'antd';
import { useTranslations } from 'next-intl';

import { AvatarList } from '../_components/avatar-list';
import { Editor } from '../_components/editor';
import { useWikiCollaboration } from '../hooks/use-wiki-collaboration';
import { useWikiPage } from '../hooks/use-wiki-page';
import { exportMarkdown, exportPdf } from '../services/wiki-export';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUser } from '@/provider/workspace';
import Share from './share';

interface DocumentContentProps {
  documentId: string;
}

export const DocumentContent = ({ documentId }: DocumentContentProps) => {
  const t = useTranslations('workspace.wiki');
  const user = useUser();

  const { page, isPageLoading, publishMutation, handleTitleInput } = useWikiPage({
    documentId,
    t,
  });

  const [editor, setEditor] = useState<BlockNoteEditor<any, any, any> | null>(null);

  const { doc, provider, isProviderConnected, remoteUsers } = useWikiCollaboration({
    documentId,
    token: user.token,
  });

  const canShare = !!page && (page.userId === user?.userId || page.userId === user?.id);

  const loading = isPageLoading || !page || !doc || !provider || !isProviderConnected;

  return (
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
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost" className="w-8 h-8 p-0">
                  <MoreHorizontal className="w-4 h-4 text-neutral-400 dark:text-neutral-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => {
                    if (!editor || !page?.title) return;
                    exportMarkdown(editor, page.title);
                  }}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  <span>Export Markdown</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => {
                    if (!editor || !page?.title) return;
                    exportPdf(editor, page.title);
                  }}
                >
                  <Download className="mr-2 h-4 w-4" />
                  <span>Export PDF</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="flex flex-row items-center gap-3 shrink-0">
          {remoteUsers && <AvatarList remoteUsers={remoteUsers} />}

          {/* 分享按钮 + Popover 弹出层 */}
          {canShare && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">{t('share') || '分享'}</Button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                sideOffset={8}
                className="w-[420px] p-0 border-0 rounded-xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] bg-transparent overflow-hidden"
              >
                <Share documentId={documentId} />
              </PopoverContent>
            </Popover>
          )}

          <Button size="sm" onClick={() => publishMutation.mutate()}>
            {publishMutation.isPending ? (
              <>
                <LoadingOutlined className="mr-1.5" />
                {t('publishing')}
              </>
            ) : (
              <>{t('publishButton')}</>
            )}
          </Button>
          <div className="flex items-center">
            <Divider type="vertical" />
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
                suppressContentEditableWarning
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                  }
                }}
                className="flex-1 outline-none rounded px-2 -mx-2 transition-all"
                onInput={handleTitleInput}
              >
                {page?.title ?? ''}
              </div>
            </h1>
            <Editor
              key={page?.id}
              pageId={page.id}
              doc={doc!}
              provider={provider!}
              remoteUsers={remoteUsers}
              onEditorReady={setEditor}
            />
          </>
        )}
      </div>
    </Spin>
  );
};
