import { useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  PanelLeft,
  EllipsisVertical,
  ArrowUpCircle,
  ChevronDown,
} from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useChatStore } from '@/stores/chat';
import { createChat, removeChat } from '@/services/chat';
import { Skeleton } from '@/components/ui/skeleton';
import { useLayoutSizeValue } from '@/hooks/use-layout-size';
import { Collapse } from 'antd';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Robot from '@/components/robot';
import { SIDEBAR_SHORTCUT_LABEL } from '../../_layout/sidebar-expand-handle';

const ChatAside = () => {
  const [showCustomChatsList, setShowCustomChatsList] = useState(true);
  const t = useTranslations('workspace.chat');
  const tSidebar = useTranslations('workspace.sidebar');
  const { builtinChats, chats, active, loading, updateActive, loadChats } = useChatStore();
  const { toggleCollapsed } = useLayoutSizeValue();

  const onCreateChat = async () => {
    const customAssistantName = t('sidebar.customAssistant');
    const res = await createChat({
      title: customAssistantName,
      description: customAssistantName,
    });
    const newChat = (res as any)?.data || res;
    if (!newChat) {
      return;
    }
    await loadChats();
    await updateActive({
      chatId: newChat.id,
      sessionId: undefined,
    });
  };

  const onDeleteChat = async (chatId: string) => {
    await removeChat(chatId);
    await loadChats();
    const state = useChatStore.getState();
    if (state.active.chatId === chatId) {
      const nextChat = state.chats.find((g) => g.config?.isDefault) || state.chats[0];
      await updateActive({
        chatId: nextChat?.id,
        sessionId: undefined,
      });
    }
  };

  const activateChat = async (chatId: string) => {
    await updateActive({
      chatId,
      sessionId: undefined,
    });
  };

  return (
    <aside className="size-full min-w-70 flex flex-col bg-[#f8f9fa] dark:bg-neutral-900 border-r border-gray-200/60 dark:border-neutral-800 select-none overflow-hidden">
      <div className="w-full flex flex-col">
        <div className="p-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-800 dark:text-neutral-100">
            {t('sidebar.title')}
          </h1>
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

        {/* Search */}
        <div className="px-4 pb-4">
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-neutral-500 group-focus-within:text-blue-500 dark:group-focus-within:text-blue-400 transition-colors" />
            <input
              type="text"
              placeholder={t('sidebar.searchPlaceholder')}
              className="w-full bg-[#eef0f2] dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-[6px] py-2.5 pl-10 pr-12 text-sm text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-blue-500/20 placeholder-gray-400 dark:placeholder-neutral-500 outline-none transition-all"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 dark:text-neutral-500 bg-white/80 dark:bg-neutral-800/80 backdrop-blur px-1.5 py-0.5 rounded border border-gray-200 dark:border-neutral-700 flex items-center gap-0.5 font-medium shadow-sm">
              ⌘ K
            </span>
          </div>
        </div>
      </div>

      <div className="size-full min-w-70 flex flex-col overflow-y-auto">
        {loading.builtinChat ? (
          <div className="flex-1 px-4 space-y-4">
            {/* Default Chat Skeleton */}
            <div className="flex items-center gap-3 p-2">
              <Skeleton className="w-11 h-11 rounded-2xl shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24 rounded" />
                <Skeleton className="h-3 w-32 rounded" />
              </div>
            </div>

            {/* Custom Chats Title Skeleton */}
            <div className="flex justify-between px-2 mt-6">
              <Skeleton className="h-3 w-16 rounded" />
              <Skeleton className="h-3 w-3 rounded" />
            </div>

            {/* Custom Chats List Skeleton */}
            <div className="space-y-3 mt-2">
              {[1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3 p-2">
                  <Skeleton className="w-11 h-11 rounded-[6px] shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-20 rounded" />
                    <Skeleton className="h-3 w-28 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {builtinChats.map((chat) => (
              <div className="px-2 mb-4" key={chat.id}>
                <div
                  onClick={() => activateChat(chat.id)}
                  className={`flex items-center gap-3 p-2 rounded-[6px] cursor-pointer transition-all ${active.chatId === chat.id ? 'bg-white shadow-md border border-gray-100 ring-1 ring-black/5' : 'hover:bg-gray-200/50'}`}
                >
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shadow-2xl">
                    <Robot status="default" size={55} />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="text-sm font-semibold truncate">
                      {chat.title || t('sidebar.defaultChatTitle')}
                    </div>
                    <div className="text-[11px] text-gray-400 truncate">
                      {chat.description || t('sidebar.defaultChatDescription')}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex-1 px-2 space-y-4">
              <Collapse
                ghost
                bordered={false}
                styles={{
                  header: {
                    padding: '4px 12px',
                  },
                  body: {
                    padding: 0,
                  },
                }}
                activeKey={showCustomChatsList ? ['customChats'] : []}
                onChange={() => setShowCustomChatsList((prev) => !prev)}
                items={[
                  {
                    key: 'customChats',
                    showArrow: false,
                    label: (
                      <div className="flex items-center justify-between text-[11px] font-bold text-gray-400 uppercase tracking-widest cursor-pointer group hover:text-gray-600 transition-colors">
                        <span className="flex items-center gap-1.5">
                          {t('sidebar.myAssistants')}
                          <ChevronDown
                            className={`w-3 h-3 transition-transform duration-200
                              ${showCustomChatsList ? '' : '-rotate-90'}`}
                          />
                        </span>
                        <Plus
                          onClick={(e) => {
                            e.stopPropagation();
                            onCreateChat();
                          }}
                          className="w-4 h-4 text-gray-700 cursor-pointer hover:text-gray-900 transition-colors"
                          strokeWidth={2.5}
                        />
                      </div>
                    ),
                    children: (
                      <div className="mt-2 space-y-1">
                        {chats.map((chat) => (
                          <div
                            key={chat.id}
                            onClick={() => activateChat(chat.id)}
                            className={`flex items-center gap-3 p-2 rounded-[6px] cursor-pointer transition-all group
                              ${active?.chatId === chat.id ? 'bg-white shadow-md border border-gray-100 ring-1 ring-black/5' : 'hover:bg-gray-200/50'}`}
                          >
                            <Image
                              width={40}
                              height={40}
                              alt="default"
                              src="https://app.lobehub.com/avatars/agent-default.png"
                            />
                            <div className="flex-1 overflow-hidden">
                              <div className="flex justify-between items-baseline">
                                <span className="text-sm font-semibold truncate text-gray-700">
                                  {chat.title || t('sidebar.untitled')}
                                </span>
                              </div>
                              <div className="text-[11px] text-gray-400 truncate mt-0.5">
                                {chat.description || t('sidebar.customAssistant')}
                              </div>
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <div className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-all">
                                  <EllipsisVertical className="w-4 h-4" />
                                </div>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="w-56" align="end">
                                <DropdownMenuItem
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950/30"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteChat(chat.id);
                                  }}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  {t('documentActions.delete')}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        ))}
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </>
        )}

        <div className="flex-1" />

        {/* Promo Section */}
        <div className="sticky bottom-0 py-4">
          <div className="p-4 mx-3 bg-linear-to-br from-gray-50 dark:from-neutral-800 to-white dark:to-neutral-900 rounded-[12px] border border-gray-200/60 dark:border-neutral-700/60 shadow-sm flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 bg-white dark:bg-neutral-800 rounded-full flex items-center justify-center shadow-md border border-gray-100 dark:border-neutral-700 text-gray-400 dark:text-neutral-500">
              <ArrowUpCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-gray-800 dark:text-neutral-200">
                {t('sidebar.upgradeTitle')}
              </h4>
              <p className="text-[10px] text-gray-500 dark:text-neutral-400 leading-relaxed px-2">
                {t('sidebar.upgradeDescription')}
              </p>
            </div>
            <button
              type="button"
              className="w-full bg-[#1a1d21] dark:bg-neutral-800 text-white dark:text-neutral-100 text-[11px] py-2.5 rounded-xl font-bold hover:bg-black dark:hover:bg-neutral-700 transition-all transform hover:-translate-y-0.5 shadow-lg shadow-black/10 dark:shadow-black/30 active:scale-95"
            >
              {t('sidebar.upgradeCta')}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default ChatAside;
