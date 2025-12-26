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
} from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { myConfetti } from '@/utils/myConfetti';
import { randomEmoji } from '@/utils/randomEmoji';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { Collapsible } from '../ui/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { queryClient } from '@/provider/query-client';
import { useUser } from '@/provider/workspace';

import * as srv from '@/services/document';

export function Aside() {
  const user = useUser();
  const t = useTranslations('workspace.wiki');
  const { data: pages, refetch } = useQuery({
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
  const { isMobile } = useSidebar();

  /**
   * Create a new wiki page, seed it with a random emoji, and redirect immediately.
   */
  const handleCreate = async () => {
    const res = await srv.createPage({
      icon: randomEmoji(),
      title: `未命名共享文档@${user?.userName ?? 'User'}`,
    });
    router.push(`/wiki/${res.data.documentId}`);
    refetch();
  };

  /**
   * Soft delete a wiki page and ensure the UI refreshes its list state.
   * @param documentId Identifier provided by the page list entry.
   */
  const handleDelete = async (documentId: string) => {
    await srv.removePage(documentId);
    toast.success('文档已移至回收站');
    refetch();
    refetchTrash();
    if (activeDocId === documentId) {
      router.push('/wiki');
    }
  };

  /**
   * Restore a soft-deleted page from trash.
   * @param documentId Identifier of the deleted page.
   */
  const handleRestore = async (documentId: string) => {
    await srv.restorePage(documentId);
    toast.success('文档已恢复');
    refetch();
    refetchTrash();
  };

  /**
   * Permanently delete a page from trash.
   * @param documentId Identifier of the page.
   */
  const handlePermanentDelete = async (documentId: string) => {
    await srv.permanentRemovePage(documentId);
    toast.success('文档已永久删除');
    refetchTrash();
  };

  const handleConfetti = () => {
    myConfetti.schoolPride();
  };
  const handleLogout = () => {
    toast.success('退出登录！');
    localStorage.removeItem('token');
    queryClient.clear();
    router.push(`/login?redirect=${window.location.pathname}`);
  };

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        {/* <div className="flex h-14 items-center px-4 lg:h-[60px] lg:px-2">
          <a href="/" className="flex items-center gap-2 ">
            <img className="w-8" src="/logo.png" />
            <p className="font-semibold text-lg">Doing</p>
          </a>
        </div> */}
        <SidebarMenu className="gap-2">
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="group hover:bg-accent/80 hover:text-accent-foreground transition-all duration-200 rounded-md"
            >
              <a>
                <Search className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                <span className="group-hover:font-medium transition-all">
                  {t('searchPlaceholder') || '搜索'}
                </span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="group hover:bg-accent/80 hover:text-accent-foreground transition-all duration-200 rounded-md"
            >
              <Link href="/wiki">
                <FileStack className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                <span className="group-hover:font-medium transition-all">
                  {t('allDocuments') || '全部文档'}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="group hover:bg-accent/80 hover:text-accent-foreground transition-all duration-200 rounded-md"
            >
              <Link href="/wiki/graph">
                <Waypoints className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                <span className="group-hover:font-medium transition-all">
                  {t('documentGraph') || '文档图谱'}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="gap-4">
        <SidebarGroup className="py-0">
          <SidebarGroupLabel className="flex flex-row justify-between items-center px-2 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <span>{t('allPages') || '所有文档'}</span>
            <SidebarGroupAction
              onClick={handleCreate}
              className="hover:bg-primary/10 hover:text-primary transition-colors rounded p-1"
            >
              <Plus className="w-4 h-4" />
            </SidebarGroupAction>
          </SidebarGroupLabel>
          <SidebarMenu className="gap-1">
            {pages?.map((item: any) => (
              <Collapsible key={item.documentId}>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    className={cn(
                      'group relative transition-all duration-200 rounded-md',
                      'hover:bg-accent/80 hover:text-accent-foreground hover:shadow-sm',
                      activeDocId === item.documentId &&
                        'bg-primary/15 text-primary font-semibold shadow-sm border-l-2 border-primary pl-3',
                    )}
                  >
                    <Link
                      href={`/wiki/${item.documentId}`}
                      title={item.title}
                      className="flex gap-2"
                    >
                      <span className="text-base flex-shrink-0 group-hover:scale-125 transition-transform duration-200">
                        {item.icon}
                      </span>
                      <span className="text-sm truncate flex-1 group-hover:font-medium transition-all">
                        {item.title}
                      </span>
                    </Link>
                  </SidebarMenuButton>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <SidebarMenuAction
                        showOnHover
                        className="hover:bg-muted/80 hover:text-foreground group-hover:opacity-100 transition-all duration-200 rounded"
                      >
                        <MoreHorizontal className="w-4 h-4 hover:scale-110 transition-transform" />
                        <span className="sr-only">More</span>
                      </SidebarMenuAction>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className="w-56 rounded-lg"
                      side={isMobile ? 'bottom' : 'right'}
                      align={isMobile ? 'end' : 'start'}
                    >
                      <DropdownMenuItem disabled className="text-muted-foreground text-xs">
                        <Star className="w-4 h-4" />
                        <span>{t('addFavorite') || '添加收藏'}</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        asChild
                        className="hover:bg-accent/80 hover:text-accent-foreground cursor-pointer transition-all duration-150"
                      >
                        <Link href={`/wiki/${item.documentId}`} target="_blank">
                          <ArrowUpRight className="w-4 h-4 hover:translate-x-0.5 hover:-translate-y-0.5 transition-transform" />
                          <span>{t('openInNewTab') || '新标签打开'}</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive hover:bg-destructive/20 hover:text-destructive cursor-pointer transition-all duration-150 rounded-sm"
                        onClick={() => handleDelete(item.documentId)}
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>{t('moveToTrash') || '移至回收站'}</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              </Collapsible>
            ))}
          </SidebarMenu>
        </SidebarGroup>

        {/* 回收站 */}
        {/* {trashPages && trashPages.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="flex flex-row justify-between">
              <span className="flex items-center gap-1">
                <Trash className="w-4 h-4" />
                回收站
              </span>
            </SidebarGroupLabel>
            <SidebarMenu>
              {trashPages?.map((item: any) => (
                <Collapsible key={item.documentId}>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild className="opacity-60">
                      <span title={item.title}>
                        <span className="text-lg">{item.icon}</span>
                        <span className="text-xs line-through">{item.title}</span>
                      </span>
                    </SidebarMenuButton>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <SidebarMenuAction showOnHover>
                          <MoreHorizontal />
                          <span className="sr-only">More</span>
                        </SidebarMenuAction>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        className="w-56 rounded-lg"
                        side={isMobile ? "bottom" : "right"}
                        align={isMobile ? "end" : "start"}
                      >
                        <DropdownMenuItem onClick={() => handleRestore(item.documentId)}>
                          <RotateCcw className="text-muted-foreground" />
                          <span>恢复文档</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="data-[highlighted]:bg-destructive data-[highlighted]:text-destructive-foreground"
                          onClick={() => handlePermanentDelete(item.documentId)}
                        >
                          <Trash2 />
                          <span>永久删除</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </SidebarMenuItem>
                </Collapsible>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        )} */}
      </SidebarContent>
      {/* <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <Button
              variant="ghost"
              size="sm"
              className="w-full h-fit flex justify-start gap-3 rounded-lg px-2 py-1 text-muted-foreground transition-all hover:text-primary"
              onClick={handleConfetti}
            >
              {currentUser && (
                <>
                  <Avatar>
                    <AvatarImage src={`https://robohash.org/${currentUser.username}?set=set4&size=100x100`} />
                    <AvatarFallback>{currentUser.username}</AvatarFallback>
                  </Avatar>
                  <p className="text-left">
                    <span className="text-lg">{currentUser.username}！</span>
                    庆祝一下 🎉
                  </p>
                </>
              )}
            </Button>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton>
              <Settings />
              设置
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton>
              <MessageCircleQuestion />
              关于
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Button variant="outline" size="sm" className="w-full mt-1" onClick={handleLogout}>
              退出登录
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter> */}
    </Sidebar>
  );
}
