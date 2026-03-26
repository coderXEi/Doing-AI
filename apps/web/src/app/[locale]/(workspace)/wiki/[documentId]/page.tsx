'use client';
import { LoadingOutlined } from '@ant-design/icons';
import { useParams } from 'next/navigation';
import {
  GitGraph,
  BookText,
  Star,
  MoreHorizontal,
  PanelRight,
  FileText,
  Download,
  Trash,
  SmilePlus,
} from 'lucide-react';
import { Spin, Segmented, Divider, Popover } from 'antd';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useState } from 'react';

import { AvatarList } from '../_components/avatar-list';
import { Editor } from '../_components/editor';
import { useDocument } from '../_hooks/use-document';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUser } from '@/provider/workspace';
import { useExportDocument } from '../_hooks/use-export';
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';

const Page = () => {
  const t = useTranslations('workspace.wiki');
  const locale = useLocale();
  const { theme } = useTheme();
  const params: any = useParams();
  const user = useUser();
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false);

  const documentId = params?.documentId;
  const {
    page,
    loading: loadingState,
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
  } = useDocument({ documentId, user });

  const { handleExportMarkdown, handleExportPDF } = useExportDocument();

  const loading = loadingState.detail || !page || !doc || !provider || !isProviderConnected;
  return (
    <Spin
      spinning={loading}
      indicator={<LoadingOutlined spin />}
      size="large"
      classNames={{
        root: 'min-h-screen flex items-center justify-center',
        container: 'w-full',
      }}
    >
      <header className="sticky w-full top-0 z-40 bg-white dark:bg-neutral-900 flex flex-row justify-between items-center h-14 px-3 border-b border-neutral-200 dark:border-neutral-700">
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
                  onClick={() => handleExportMarkdown({ title: page?.title })}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  <span>{t('documentActions.exportMarkdown')}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => handleExportPDF({ title: page?.title })}
                >
                  <Download className="mr-2 h-4 w-4" />
                  <span>{t('documentActions.exportPDF')}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="flex flex-row items-center gap-3 shrink-0">
          {saveStatusText && (
            <div className="text-xs text-neutral-500 dark:text-neutral-400">{saveStatusText}</div>
          )}
          {remoteUsers && <AvatarList remoteUsers={remoteUsers} />}
          <Button size="sm" variant="secondary" onClick={handlePublish}>
            {t('shareButton')}
          </Button>
          <Button size="sm" onClick={handlePublish}>
            {loadingState.publish ? (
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
              className="flex flex-row items-center gap-4 py-8 sm:py-12 text-3xl sm:text-4xl font-bold group"
              style={{
                marginBottom: 0,
                padding: '48px 54px 16px',
              }}
            >
              <Popover
                open={openEmojiPicker}
                onOpenChange={setOpenEmojiPicker}
                trigger="click"
                styles={{
                  container: {
                    padding: 0,
                  },
                }}
                content={
                  <Picker
                    data={data}
                    locale={locale}
                    theme={theme ?? 'light'}
                    previewPosition="none"
                    onEmojiSelect={(emoji: any) => {
                      handleIconChange(emoji.native);
                      setOpenEmojiPicker(false);
                    }}
                  />
                }
              >
                {page?.icon ? (
                  <div className="flex items-center">
                    <div className="relative group/icon">
                      <span className="text-4xl cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded px-1">
                        {page.icon}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="flex text-xs items-center gap-2 text-gray-400 hover:text-gray-600 cursor-pointer 
                    dark:hover:text-neutral-300 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleIconChange('');
                      }}
                    >
                      <span>
                        <Trash size={12} />
                      </span>
                      <span className="">删除图标</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="flex text-xs items-center gap-2 text-gray-400 hover:text-gray-600 cursor-pointer 
                    dark:hover:text-neutral-300 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <span>
                      <SmilePlus size={12} />
                    </span>
                    <span className="">选择图标</span>
                  </button>
                )}
              </Popover>
              <div
                contentEditable
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                  }
                }}
                className="flex-1 outline-none rounded px-2 -mx-2 transition-all"
                onInput={handleTitleInput}
                dangerouslySetInnerHTML={{ __html: page?.title ?? '' }}
              />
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

export default Page;
