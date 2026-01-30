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
  PanelRight,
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
import { createStaticStyles } from 'antd-style';
import { Menu, Input, Typography, Skeleton, Divider, Space, Modal } from 'antd';
import { randomEmoji } from '@/utils/randomEmoji';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUser } from '@/provider/workspace';
import { Button } from '@/components/ui/button';
import { useLayoutSizeValue } from '@/hooks/use-layout-size';

import * as srv from '@/services/document';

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
  const user = useUser();
  const { toggleCollapsed, collapsed } = useLayoutSizeValue();

  const t = useTranslations('workspace.wiki');

  const {
    data: pages = [],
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

  const handleCreate = async () => {
    const fallbackUserName = user?.userName ?? t('fallbackUser');
    const res = await srv.createPage({
      icon: randomEmoji(),
      title: t('untitledSharedDocument', { userName: fallbackUserName }),
    });
    if (res.data?.id) {
      router.push(`/wiki/${res.data.id}`);
    }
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
          <Button
            size="sm"
            variant="ghost"
            className="w-10 h-10 p-0"
            onClick={() => toggleCollapsed('left')}
          >
            {collapsed.left ? (
              <PanelRight className="text-neutral-400 dark:text-neutral-500 w-5! h-5!" />
            ) : (
              <PanelLeft className="text-neutral-400 dark:text-neutral-500 w-5! h-5!" />
            )}
          </Button>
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

      {/* FAVS 分组 */}
      <div className="px-3 flex-1 overflow-hidden">
        <div className="text-xs font-medium text-neutral-400 dark:text-neutral-600 uppercase tracking-wider mb-3">
          {t('sections.favorites')}
        </div>
        <div className="space-y-2">
          {favoriteItems.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50 group"
              // onClick={() => router.push(item.path)}
            >
              <div className="flex items-center gap-3">
                <div className={cn('w-2 h-2 rounded-full', item.color)} />
                <span className="text-sm text-neutral-700 dark:text-neutral-300">{item.name}</span>
              </div>
              <div className="text-xs text-neutral-400 dark:text-neutral-500 font-mono">
                {item.shortcut}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-medium text-neutral-400 dark:text-neutral-600 uppercase tracking-wider">
              {t('sections.documents')}
            </div>
            <button
              type="button"
              onClick={handleCreate}
              className="p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              title={t('newDocument')}
            >
              <Plus className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
            </button>
          </div>
          <div className="space-y-1 max-h-96 overflow-y-auto">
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
              pages?.map((item: any) => (
                <div
                  key={item.id}
                  className={cn(
                    'flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50 group',
                    activeDocId === item.id && 'bg-blue-50 dark:bg-neutral-800/50',
                  )}
                >
                  <div
                    className="flex items-center gap-3 flex-1 min-w-0"
                    onClick={() => router.push(`/wiki/${item.id}`)}
                  >
                    <span className="text-base shrink-0">{item.icon}</span>
                    <span className="text-sm text-neutral-700 dark:text-neutral-300 truncate">
                      {item.title}
                    </span>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <div className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-all">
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
