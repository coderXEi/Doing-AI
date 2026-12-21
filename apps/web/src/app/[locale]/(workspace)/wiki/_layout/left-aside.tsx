import {
  ArrowUpRight,
  Plus,
  Search,
  Trash2,
  ChevronRight,
  PanelLeft,
  Link as LinkIcon,
  Edit3,
  EllipsisVertical,
  Pin,
  PinOff,
  FolderOpen,
  FileText,
  Download,
} from 'lucide-react';
import { useParams, usePathname } from 'next/navigation';
import { useRouter } from '@bprogress/next';
import Link from 'next/link';
import Image from 'next/image';

import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { createStaticStyles } from 'antd-style';
import { Skeleton, Modal } from 'antd';
import { randomEmoji } from '@/utils/randomEmoji';
import { useLayoutSizeValue } from '@/hooks/use-layout-size';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUser } from '@/provider/workspace';

import { useWikiStore } from '@/stores/wiki';
import { useExportDocument } from '../_hooks/use-export';
import { SIDEBAR_SHORTCUT_LABEL } from '../../_layout/sidebar-expand-handle';

const styles = createStaticStyles(({ css }) => {
  return {
    avatar: css`
      border-radius: 10px;
      overflow: hidden;
      display: flex;
      justify-content: center;
      align-items: center;
      width: 40px;
      height: 40px;
      position: relative;
      box-sizing: border-box;
      background: transparent;
      box-shadow: 0 0 0 0 #222222;
      transition: box-shadow 200ms ease-out;
      &:hover {
        box-shadow: 0 0 0 2px #222222;
        &::before {
          transform: skewX(-45deg) translateX(400%);
          transition: transform 200ms ease-out;
        }
      }
      &::before {
        content: '';
        position: absolute;
        width: 25%;
        height: 100%;
        background: rgba(255, 255, 255, 0.5);
        overflow: hidden;
        box-sizing: border-box;
        transform: skewX(-45deg) translateX(-400%);
        transition: transform 200ms ease-out;
      }
    `,
  };
});

export function LeftAside() {
  const params: any = useParams();
  const documentId = params?.documentId;
  const user = useUser();
  const { toggleCollapsed } = useLayoutSizeValue();

  const t = useTranslations('workspace.wiki');
  const tSidebar = useTranslations('workspace.sidebar');

  const { pages, pinnedPages, loading, createPage, removePage, togglePin } = useWikiStore();

  const { handleExportMarkdown, handleExportPDF } = useExportDocument();

  const router = useRouter();
  const pathname = usePathname();
  const activeDocId = pathname?.match(/\/wiki\/([^/]+)/)?.[1];

  const handleCreate = async () => {
    const fallbackUserName = user?.userName ?? t('fallbackUser');
    const res = await createPage({
      icon: randomEmoji(),
      title: t('untitledSharedDocument', { userName: fallbackUserName }),
    });
    if (res?.id) {
      router.push(`/wiki/${res.id}`);
    }
  };

  /**
   * Soft delete a wiki page and ensure the UI refreshes its list state.
   * @param documentId Identifier provided by the page list entry.
   */
  const handleDelete = async (documentId: string) => {
    Modal.confirm({
      title: t('confirmDeleteTitle'),
      content: t('confirmDeleteContent'),
      okText: t('confirmDeleteOk'),
      cancelText: t('confirmDeleteCancel'),
      okButtonProps: { danger: true },
      onOk: async () => {
        await removePage(documentId);
        toast.success(t('toastMovedToTrash'));
        if (activeDocId === documentId) {
          router.push('/wiki');
        }
      },
    });
  };

  /**
   * Toggle pin status for a document.
   * @param documentId Identifier of the document.
   * @param currentPinned Current pin status.
   */
  const handleTogglePin = async (documentId: string, currentPinned: boolean) => {
    await togglePin(documentId, !currentPinned);
    toast.success(currentPinned ? t('toastUnpinned') : t('toastPinned'));
  };

  // 主导航菜单项
  const mainMenuItems: any = [
    {
      icon: <Search className="w-5 h-5" />,
      label: t('mainMenu.search'),
      path: '/dashboard',
    },
  ];

  return (
    <div className="w-full h-screen bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 flex flex-col">
      <div className="p-3 pb-3">
        <div className="flex items-center pb-4 border-b border-neutral-200 dark:border-neutral-800 justify-between">
          <div className="flex items-center gap-2">
            <div className={cn(styles.avatar)}>
              <Image
                src={
                  user?.avatar ||
                  'https://img.clerk.com/eyJ0eXBlIjoicHJveHkiLCJzcmMiOiJodHRwczovL2ltYWdlcy5jbGVyay5kZXYvb2F1dGhfZ2l0aHViL2ltZ18zMVJQeVNaTWNueUN3dnIxdkh2U3ZEczV5R0YifQ'
                }
                className="rounded-lg"
                width={40}
                height={40}
                alt="Avatar"
              />
            </div>
            <div>
              <div className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                {user.nickName}
              </div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400">
                {t('profileWorkspace')}
              </div>
            </div>
          </div>
          <button
            onClick={() => toggleCollapsed('left')}
            type="button"
            aria-label={tSidebar('collapseSidebar')}
            aria-keyshortcuts="Control+Alt+Comma"
            title={`${tSidebar('collapseSidebar')} (${SIDEBAR_SHORTCUT_LABEL})`}
            className="p-2.5 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg text-gray-500 dark:text-neutral-400 transition-all active:scale-90"
          >
            <PanelLeft className="text-neutral-400 size-5 dark:text-neutral-500" />
          </button>
        </div>
      </div>

      {/* MAIN 分组 */}
      <div className="px-3 pb-2">
        <div className="text-xs font-medium text-neutral-400 dark:text-neutral-600 uppercase tracking-wider mb-3">
          {t('sections.main')}
        </div>
        <div className="space-y-1">
          {mainMenuItems.map((item: any) => (
            <div
              key={item.path}
              className={cn(
                'flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors group',
                pathname === item.path
                  ? 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                  : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/50',
              )}
              onClick={() => router.push(item.path)}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'transition-colors',
                    pathname === item.path
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-neutral-500 dark:text-neutral-400',
                  )}
                >
                  {item.icon}
                </span>
                <span className="text-sm font-medium">{item.label}</span>
              </div>
              {item.hasSubmenu && (
                <ChevronRight className="w-4 h-4 text-neutral-400 dark:text-neutral-600" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* PINNED 分组 */}
      <div className="px-2 flex-1 overflow-hidden">
        <div className="text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wide mb-2 px-1.5">
          {t('sections.pinned')}
        </div>
        <div className="space-y-[2px] max-h-40 overflow-y-auto">
          {pinnedPages.length === 0 ? (
            <div className="text-xs text-neutral-400 dark:text-neutral-500 px-2 py-[3px]">
              {t('noPinnedDocuments')}
            </div>
          ) : (
            pinnedPages.map((item: any) => (
              <div
                key={item.id}
                className={cn(
                  'group flex items-center justify-between px-2 py-[3px] rounded-md cursor-pointer transition-all duration-150',
                  'hover:bg-neutral-100/80 dark:hover:bg-neutral-800/60',
                  activeDocId === item.id && 'bg-neutral-100/60 dark:bg-neutral-800/40',
                )}
              >
                <div
                  className="flex items-center gap-2 flex-1 min-w-0"
                  onClick={() => router.push(`/wiki/${item.id}`)}
                >
                  <span className="text-[14px] shrink-0 opacity-90">{item.icon}</span>
                  <span className="text-[13px] text-neutral-600 dark:text-neutral-300 truncate font-normal">
                    {item.title}
                  </span>
                </div>
                <button
                  type="button"
                  className="opacity-0 group-hover:opacity-100 p-[2px] rounded hover:bg-neutral-200/70 dark:hover:bg-neutral-700/70 transition-all duration-150"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTogglePin(item.id, true);
                  }}
                  title={t('documentActions.unpin')}
                >
                  <PinOff className="w-3 h-3 text-neutral-400 dark:text-neutral-500" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5 px-1.5">
            <div className="text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wide">
              {t('sections.documents')}
            </div>
            <button
              type="button"
              onClick={handleCreate}
              className="p-[2px] rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors duration-150"
              title={t('newDocument')}
            >
              <Plus className="w-3 h-3 text-neutral-400 dark:text-neutral-500" />
            </button>
          </div>
          <div className="space-y-[2px] max-h-96 overflow-y-auto">
            {loading.pages ? (
              <div className="space-y-[2px]">
                {[...Array.from({ length: 3 })].map((_, i) => (
                  <div key={i} className="flex items-center gap-2 px-2 py-[3px]">
                    <Skeleton.Avatar size="small" shape="square" active />
                    <Skeleton.Input size="small" active className="w-30" />
                  </div>
                ))}
              </div>
            ) : (
              pages?.map((item: any) => (
                <div
                  key={item.id}
                  className={cn(
                    'flex items-center justify-between px-2 py-[3px] rounded-md cursor-pointer transition-all duration-150 group',
                    'hover:bg-neutral-100/80 dark:hover:bg-neutral-800/60',
                    activeDocId === item.id && 'bg-neutral-100/60 dark:bg-neutral-800/40',
                  )}
                >
                  <div
                    className="flex items-center gap-2 flex-1 min-w-0"
                    onClick={() => router.push(`/wiki/${item.id}`)}
                  >
                    <span className="text-[14px] shrink-0 opacity-90">{item.icon}</span>
                    <span className="text-[13px] text-neutral-600 dark:text-neutral-300 truncate font-normal">
                      {item.title}
                    </span>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100 p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-all outline-none"
                      >
                        <EllipsisVertical className="w-4 h-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end">
                      <DropdownMenuItem>
                        <Edit3 className="w-4 h-4 mr-2" />
                        {t('documentActions.rename')}
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <LinkIcon className="w-4 h-4 mr-2" />
                        {t('documentActions.copyLink')}
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/wiki/${item.id}`} target="_blank">
                          <ArrowUpRight className="w-4 h-4 mr-2" />
                          {t('documentActions.openInNewTab')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <FolderOpen className="w-4 h-4 mr-2" />
                        {t('documentActions.removeFromFolder')}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTogglePin(item.id, item.pinned);
                        }}
                      >
                        {item.pinned ? (
                          <>
                            <PinOff className="w-4 h-4 mr-2" />
                            {t('documentActions.unpin')}
                          </>
                        ) : (
                          <>
                            <Pin className="w-4 h-4 mr-2" />
                            {t('documentActions.pin')}
                          </>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="cursor-pointer"
                        onClick={() =>
                          handleExportMarkdown({ documentId: item.id, title: item.title })
                        }
                      >
                        <FileText className="mr-2 h-4 w-4" />
                        <span>{t('documentActions.exportMarkdown')}</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="cursor-pointer"
                        onClick={() => handleExportPDF({ documentId: item.id, title: item.title })}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        <span>{t('documentActions.exportPDF')}</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950/30"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(item.id);
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        {t('documentActions.delete')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <div className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-all">
                    <Plus className="w-4 h-4" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
