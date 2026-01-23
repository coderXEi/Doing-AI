import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  FileStack,
  MoreHorizontal,
  Plus,
  Search,
  Star,
  Trash2,
  Waypoints,
  Settings,
  Brain,
  BookOpen,
  LayoutDashboard,
  Calendar,
  Clock,
  FolderOpen,
  Users,
  Zap,
  Gift,
  FileText,
  ChevronRight,
  PanelLeft,
  Link as LinkIcon,
  Edit3,
  EllipsisVertical,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useRouter } from '@bprogress/next';
import Link from 'next/link';
import Image from 'next/image';

import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';
import { Menu, Input, Typography, Skeleton, Divider, Space, Modal } from 'antd';
import { myConfetti } from '@/utils/myConfetti';
import { randomEmoji } from '@/utils/randomEmoji';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { queryClient } from '@/provider/query-client';
import { useUser } from '@/provider/workspace';
import { Button } from '@/components/ui/button';

import * as srv from '@/services/document';

export function Aside() {
  const user = useUser();

  const t = useTranslations('workspace.wiki');
  const [searchValue, setSearchValue] = useState('');
  const [filteredPages, setFilteredPages] = useState<any[]>([]);

  const {
    data: pages,
    refetch,
    isLoading,
  } = useQuery({
    queryKey: ['pages'],
    queryFn: async () => {
      return (await srv.fetchPageList()).data;
    },
  });

  const { data: trashPages, refetch: refetchTrash } = useQuery({
    queryKey: ['trashPages'],
    queryFn: async () => {
      return (await srv.fetchTrashPages()).data;
    },
  });

  const router = useRouter();
  const pathname = usePathname();
  const activeDocId = pathname?.match(/\/wiki\/([^/]+)/)?.[1];

  // 同步文档数据到过滤状态
  useEffect(() => {
    if (pages && !searchValue) {
      setFilteredPages(pages);
    }
  }, [pages]);

  // 搜索功能
  const handleSearch = (value: string) => {
    setSearchValue(value);
    if (!pages) return;

    if (value.trim()) {
      const filtered = pages.filter(
        (page: any) =>
          page.title.toLowerCase().includes(value.toLowerCase()) ||
          page.content?.toLowerCase().includes(value.toLowerCase()),
      );
      setFilteredPages(filtered);
    } else {
      setFilteredPages(pages);
    }
  };

  const handleCreate = async () => {
    const fallbackUserName = user?.userName ?? t('fallbackUser');
    const res = await srv.createPage({
      icon: randomEmoji(),
      title: t('untitledSharedDocument', { userName: fallbackUserName }),
    });
    router.push(`/wiki/${res.data.documentId}`);
    refetch();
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
        await srv.removePage(documentId);
        toast.success(t('toastMovedToTrash'));
        refetch();
        refetchTrash();
        if (activeDocId === documentId) {
          router.push('/wiki');
        }
      },
    });
  };

  /**
   * Restore a soft-deleted page from trash.
   * @param documentId Identifier of the deleted page.
   */
  const handleRestore = async (documentId: string) => {
    await srv.restorePage(documentId);
    toast.success(t('toastRestored'));
    refetch();
    refetchTrash();
  };

  /**
   * Permanently delete a page from trash.
   * @param documentId Identifier of the page.
   */
  const handlePermanentDelete = async (documentId: string) => {
    await srv.permanentRemovePage(documentId);
    toast.success(t('toastPermanentDeleted'));
    refetchTrash();
  };

  const handleConfetti = () => {
    myConfetti.schoolPride();
  };
  const handleLogout = () => {
    toast.success(t('toastLogout'));
    localStorage.removeItem('token');
    queryClient.clear();
    router.push(`/signin?redirect=${window.location.pathname}`);
  };

  // 主导航菜单项
  const mainMenuItems: any = [
    {
      icon: <Search className="w-5 h-5" />,
      label: t('mainMenu.search'),
      path: '/dashboard',
    },
    // {
    //   icon: <Calendar className="w-5 h-5" />,
    //   label: 'Calendar',
    //   path: '/calendar',
    //   hasSubmenu: true,
    // },
    // {
    //   icon: <Clock className="w-5 h-5" />,
    //   label: 'Time Off',
    //   path: '/time-off',
    // },
    // {
    //   icon: <FolderOpen className="w-5 h-5" />,
    //   label: 'Projects',
    //   path: '/projects',
    // },
    // {
    //   icon: <Users className="w-5 h-5" />,
    //   label: 'Teams',
    //   path: '/teams',
    // },
    // {
    //   icon: <Zap className="w-5 h-5" />,
    //   label: 'Integrations',
    //   path: '/integrations',
    // },
    // {
    //   icon: <Gift className="w-5 h-5" />,
    //   label: 'Benefits',
    //   path: '/benefits',
    // },
    // {
    //   icon: <FileText className="w-5 h-5" />,
    //   label: 'Documents',
    //   path: '/wiki',
    // },
  ];

  // 收藏项目
  const favoriteItems = [
    {
      name: t('favorites.loomMobileApp'),
      shortcut: '⌘1',
      color: 'bg-purple-500',
      // path: '/projects/loom-mobile',
    },
    {
      name: t('favorites.mondayRedesign'),
      shortcut: '⌘2',
      color: 'bg-red-500',
      // path: '/projects/monday-redesign',
    },
    {
      name: t('favorites.udemyCourses'),
      shortcut: '⌘7',
      color: 'bg-green-500',
      // path: '/projects/udemy-courses',
    },
  ];

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col">
      {/* 主容器 - 卡片样式 */}
      {/* 工作区头部 */}
      <div className="p-3 pb-3">
        <div className="flex items-center pb-4 border-b justify-between border-gray-200">
          <div className="flex items-center gap-2">
            <div className="relative w-10 h-10 flex items-center justify-center bg-transparent transition-all duration-200 ease-out hover:shadow-[0_0_0_2px_#222222] rounded-lg group">
              <div className="absolute inset-0 w-1/4 h-full bg-white/50 transform -skew-x-12 -translate-x-full transition-transform duration-200 ease-out group-hover:translate-x-[400%] pointer-events-none" />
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
              <div className="text-lg font-semibold text-gray-900">{user.nickName}</div>
              <div className="text-sm text-gray-600">{t('profileWorkspace')}</div>
            </div>
          </div>
          <Button size="sm" variant="ghost" className="w-10 h-10 p-0">
            <PanelLeft className="text-gray-400 w-5! h-5!" />
          </Button>
        </div>
      </div>

      {/* MAIN 分组 */}
      <div className="px-3 pb-2">
        <div className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
          {t('sections.main')}
        </div>
        <div className="space-y-1">
          {mainMenuItems.map((item: any) => (
            <div
              key={item.path}
              className={cn(
                'flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors group',
                pathname === item.path
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-50',
              )}
              onClick={() => router.push(item.path)}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'transition-colors',
                    pathname === item.path ? 'text-blue-600' : 'text-gray-500',
                  )}
                >
                  {item.icon}
                </span>
                <span className="text-sm font-medium">{item.label}</span>
              </div>
              {item.hasSubmenu && <ChevronRight className="w-4 h-4 text-gray-400" />}
            </div>
          ))}
        </div>
      </div>

      {/* FAVS 分组 */}
      <div className="px-3 flex-1 overflow-hidden">
        <div className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
          {t('sections.favorites')}
        </div>
        <div className="space-y-2">
          {favoriteItems.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors hover:bg-gray-50 group"
              // onClick={() => router.push(item.path)}
            >
              <div className="flex items-center gap-3">
                <div className={cn('w-2 h-2 rounded-full', item.color)} />
                <span className="text-sm text-gray-700">{item.name}</span>
              </div>
              <div className="text-xs text-gray-400 font-mono">{item.shortcut}</div>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              {t('sections.documents')}
            </div>
            <button
              type="button"
              onClick={handleCreate}
              className="p-1 rounded hover:bg-gray-100 transition-colors"
              title={t('newDocument')}
            >
              <Plus className="w-4 h-4 text-gray-500" />
            </button>
          </div>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {isLoading ? (
              <div className="space-y-2">
                {[...Array.from({ length: 3 })].map((_, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2">
                    <Skeleton.Avatar size="small" shape="square" active />
                    <Skeleton.Input size="small" active className="w-30" />
                  </div>
                ))}
              </div>
            ) : (
              pages.slice(0, 5).map((item: any) => (
                <div
                  key={item.documentId}
                  className={cn(
                    'group flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer',
                    activeDocId === item.documentId && 'bg-blue-50',
                  )}
                >
                  <div
                    className="flex items-center gap-3 flex-1 min-w-0"
                    onClick={() => router.push(`/wiki/${item.documentId}`)}
                  >
                    <span className="text-base shrink-0">{item.icon}</span>
                    <span className="text-sm text-gray-700 truncate">{item.title}</span>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <div className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-gray-200 transition-all">
                        <EllipsisVertical className="w-4 h-4" />
                      </div>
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
                        <Link href={`/wiki/${item.documentId}`} target="_blank">
                          <ArrowUpRight className="w-4 h-4 mr-2" />
                          {t('documentActions.openInNewTab')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <FolderOpen className="w-4 h-4 mr-2" />
                        {t('documentActions.removeFromFolder')}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem disabled>
                        <Star className="w-4 h-4 mr-2" />
                        {t('addFavorite')}
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <FileStack className="w-4 h-4 mr-2" />
                        {t('documentActions.copy')}
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Waypoints className="w-4 h-4 mr-2" />
                        {t('documentActions.move')}
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <ArrowUpRight className="w-4 h-4 mr-2" />
                        {t('documentActions.export')}
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Star className="w-4 h-4 mr-2" />
                        {t('documentActions.pin')}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(item.documentId);
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        {t('documentActions.delete')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <div className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-gray-200 transition-all">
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
