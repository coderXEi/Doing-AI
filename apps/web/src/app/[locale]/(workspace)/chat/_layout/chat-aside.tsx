import React from 'react';
import {
  Search,
  Plus,
  MessageSquare,
  ArrowUpCircle,
  Trash2,
  ChevronDown,
  PanelLeftOpen,
  PanelLeftClose,
} from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useChatStore } from '@/stores/chatStore';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';

const ChatAside = () => {
  const t = useTranslations('workspace.chat');
  const {
    chatAsideCollapsed,
    chatGroups,
    activeChatGroup,
    toggleChatAsideCollapsed,
    setActiveChatGroup,
    createChatGroup,
    deleteChatGroup,
    isLoadingChats,
  } = useChatStore();

  const defaultChat = chatGroups.find((g) => g.config?.isDefault);
  const customChats = chatGroups.filter((g) => !g.config?.isDefault);

  const handleCreateNewChat = async () => {
    const customAssistantName = t('sidebar.customAssistant');
    const newChat = await createChatGroup(customAssistantName, customAssistantName);
    if (newChat) {
      setActiveChatGroup(newChat);
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    await deleteChatGroup(chatId);
    if (defaultChat) {
      setActiveChatGroup(defaultChat);
    }
  };

  return (
    <motion.aside
      initial={{ width: 280 }}
      animate={{ width: chatAsideCollapsed ? 0 : 280 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="h-full flex flex-col bg-[#f8f9fa] border-r border-gray-200/60 select-none overflow-hidden"
    >
      <div className="w-70 h-full flex flex-col">
        <div className="p-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-800">{t('sidebar.title')}</h1>
          <button
            onClick={toggleChatAsideCollapsed}
            type="button"
            className="p-2.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-all active:scale-90"
          >
            <PanelLeftClose className="size-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 pb-4">
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder={t('sidebar.searchPlaceholder')}
              className="w-full bg-[#eef0f2] border-none rounded-[8px] py-2.5 pl-10 pr-12 text-sm focus:ring-2 focus:ring-blue-500/20 placeholder-gray-400 outline-none transition-all"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 bg-white/80 backdrop-blur px-1.5 py-0.5 rounded border border-gray-200 flex items-center gap-0.5 font-medium shadow-sm">
              ⌘ K
            </span>
          </div>
        </div>

        {isLoadingChats ? (
          <div className="flex-1 px-4 space-y-4 overflow-hidden">
            <div className="flex items-center gap-3 p-2">
              <Skeleton className="w-11 h-11 rounded-2xl shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24 rounded" />
                <Skeleton className="h-3 w-32 rounded" />
              </div>
            </div>

            <div className="flex justify-between px-2 mt-6">
              <Skeleton className="h-3 w-16 rounded" />
              <Skeleton className="h-3 w-3 rounded" />
            </div>

            <div className="space-y-3 mt-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-2">
                  <Skeleton className="w-11 h-11 rounded-[10px] shrink-0" />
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
            {defaultChat && (
              <div className="px-2 mb-4">
                <div
                  onClick={() => setActiveChatGroup(defaultChat)}
                  className={`flex items-center gap-3 p-2 rounded-[10px] cursor-pointer transition-all ${activeChatGroup?.id === defaultChat.id ? 'bg-white shadow-md border border-gray-100 ring-1 ring-black/5' : 'hover:bg-gray-200/50'}`}
                >
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shadow-2xl">
                    <Image
                      src={'/images/chat.png'}
                      className="shrink-0 rounded-full"
                      width={35}
                      height={35}
                      alt="Avatar"
                    />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="text-sm font-semibold truncate">
                      {defaultChat.title || t('sidebar.defaultChatTitle')}
                    </div>
                    <div className="text-[11px] text-gray-400 truncate">
                      {defaultChat.description || t('sidebar.defaultChatDescription')}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Custom Chats List */}
            <div className="flex-1 overflow-y-auto px-2 space-y-4">
              {/* {customChats.length > 0 && ( */}
              <div>
                <div className="flex items-center justify-between px-3 py-1 text-[11px] font-bold text-gray-400 uppercase tracking-widest cursor-pointer group hover:text-gray-600 transition-colors">
                  <span className="flex items-center gap-1.5">
                    {t('sidebar.myAssistants')} <ChevronDown className="w-3 h-3" />
                  </span>

                  <Plus
                    onClick={handleCreateNewChat}
                    className="w-4 h-4 text-gray-700 cursor-pointer hover:text-gray-900 transition-colors"
                    strokeWidth={2.5}
                  />
                </div>
                <div className="mt-2 space-y-1">
                  {customChats.map((chat) => (
                    <div
                      key={chat.id}
                      onClick={() => setActiveChatGroup(chat)}
                      style={{
                        borderRadius: 12,
                      }}
                      className={`flex items-center gap-3 p-2 cursor-pointer transition-all group ${activeChatGroup?.id === chat.id ? 'bg-white shadow-md border border-gray-100 ring-1 ring-black/5' : 'hover:bg-gray-200/50'}`}
                    >
                      <div className="w-11 h-11 bg-gray-100 rounded-[10px] flex items-center justify-center shadow-inner border border-gray-200/50">
                        <MessageSquare className="w-5 h-5 text-indigo-500" />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <div className="flex justify-between items-baseline">
                          <span className="text-sm font-semibold truncate text-gray-700">
                            {chat.title || t('sidebar.untitled')}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteChat(chat.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 rounded-lg transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                          </button>
                        </div>
                        <div className="text-[11px] text-gray-400 truncate mt-0.5">
                          {chat.description || t('sidebar.customAssistant')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* )} */}
            </div>
          </>
        )}

        {/* Promo Section */}
        <div className="p-4 mx-3 mb-4 bg-gradient-to-br from-gray-50 to-white rounded-[12px] border border-gray-200/60 shadow-sm flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md border border-gray-100 text-gray-400">
            <ArrowUpCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-gray-800">{t('sidebar.upgradeTitle')}</h4>
            <p className="text-[10px] text-gray-500 leading-relaxed px-2">
              {t('sidebar.upgradeDescription')}
            </p>
          </div>
          <button
            type="button"
            className="w-full bg-[#1a1d21] text-white text-[11px] py-2.5 rounded-xl font-bold hover:bg-black transition-all transform hover:-translate-y-0.5 shadow-lg shadow-black/10 active:scale-95"
          >
            {t('sidebar.upgradeCta')}
          </button>
        </div>
      </div>
    </motion.aside>
  );
};

export default ChatAside;
