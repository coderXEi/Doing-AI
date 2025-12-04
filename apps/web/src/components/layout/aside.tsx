import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  FileStack,
  MessageCircleQuestion,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  StarOff,
  Trash2,
  Waypoints,
  Trash,
  RotateCcw,
  Upload,
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { myConfetti } from "@/utils/myConfetti";
import { randomEmoji } from "@/utils/randomEmoji";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { Collapsible } from "../ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { queryClient } from "@/provider/query-client";
import { useUser } from "@/provider/user-context";

import * as srv from "@/services";

export function Aside() {
  const user = useUser();
  const { data: pages, refetch } = useQuery({
    queryKey: ["pages"],
    queryFn: async () => {
      return (await srv.fetchPageList()).data;
    },
  });

  const { data: trashPages, refetch: refetchTrash } = useQuery({
    queryKey: ["trashPages"],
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
      // "Untitled shared doc @ <user>"
      title: "未命名共享文档@" + (user?.userName ?? "User"),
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
    toast.success("文档已移至回收站");
    refetch();
    refetchTrash();
    if (activeDocId === documentId) {
      router.push("/wiki");
    }
  };

  /**
   * Restore a soft-deleted page from trash.
   * @param documentId Identifier of the deleted page.
   */
  const handleRestore = async (documentId: string) => {
    await srv.restorePage(documentId);
    toast.success("文档已恢复");
    refetch();
    refetchTrash();
  };

  /**
   * Permanently delete a page from trash.
   * @param documentId Identifier of the page.
   */
  const handlePermanentDelete = async (documentId: string) => {
    await srv.permanentRemovePage(documentId);
    toast.success("文档已永久删除");
    refetchTrash();
  };

  const handleConfetti = () => {
    myConfetti.schoolPride();
  };
  const handleLogout = () => {
    toast.success("退出登录！");
    localStorage.removeItem("token");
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
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <a>
                <Search />
                {/* Search */}
                <span>搜索</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link href="/wiki">
                <FileStack />
                {/* All Documents */}
                <span>全部文档</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link href="/wiki/graph">
                <Waypoints />
                {/* Document Graph */}
                <span>文档图谱</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="flex flex-row justify-between">
            {/* All Pages */}
            <span>所有文档</span>
            <SidebarGroupAction onClick={handleCreate}>
              <Plus />
            </SidebarGroupAction>
          </SidebarGroupLabel>
          <SidebarMenu>
            {pages?.map((item: any) => (
              <Collapsible key={item.documentId}>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    className={cn(
                      activeDocId === item.documentId &&
                        "bg-zinc-100 font-bold",
                    )}
                  >
                    <Link href={`/wiki/${item.documentId}`} title={item.title}>
                      <span className="text-lg">{item.icon}</span>
                      <span className="text-xs">{item.title}</span>
                    </Link>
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
                      <DropdownMenuItem disabled>
                        <StarOff className="text-muted-foreground" />
                        {/* Unfavorite */}
                        <span>取消收藏</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href={`/wiki/${item.documentId}`} target="_blank">
                          <ArrowUpRight className="text-muted-foreground" />
                          {/* Open in New Tab */}
                          <span>新标签打开</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="data-[highlighted]:bg-destructive data-[highlighted]:text-destructive-foreground"
                        onClick={() => handleDelete(item.documentId)}
                      >
                        <Trash2 />
                        <span>移至回收站</span>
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
