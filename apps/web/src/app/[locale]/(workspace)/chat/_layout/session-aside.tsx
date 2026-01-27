import { Search, MessageSquareDiff, Trash2, Star, MoreHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useChatStore } from '@/stores/chat';
import { removeSession } from '@/services/session';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';

const SessionAside = () => {
  const t = useTranslations('workspace.chat');
  const { sessions, chats, active, loadSessions, updateActive, loading, sessionAsideCollapsed } =
    useChatStore();
  const activeChat = chats.find((chat) => chat.id === active.chatId) || null;
  const activeSession = sessions.find((session) => session.id === active.sessionId) || null;
  const isLoadingSessions = loading.session;

  const onDeleteSession = async (sessionId: string) => {
    await removeSession(sessionId);
    if (activeSession?.id === sessionId) {
      await updateActive({
        chatId: active.chatId,
        sessionId: undefined,
      });
    }
    if (sessions.length <= 0) {
      await updateActive({
        chatId: active.chatId,
        sessionId: undefined,
      });
    }
    if (activeChat) {
      await loadSessions(activeChat.id);
    }
  };

  const activateSession = async (sessionId: string | undefined) => {
    await updateActive({
      chatId: active.chatId,
      sessionId,
    });
  };

  return (
    <motion.aside
      initial={{ width: sessionAsideCollapsed ? 0 : 260 }}
      animate={{ width: sessionAsideCollapsed ? 0 : 260 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="h-full flex flex-col bg-white dark:bg-neutral-900 border-l border-gray-100 dark:border-neutral-800 overflow-hidden flex-shrink-0 select-none"
    >
      <div className="w-65 h-full flex flex-col">
        <div className="p-5 flex items-center justify-between">
          <h2 className="font-bold text-xs uppercase tracking-[0.15em] text-gray-400 dark:text-neutral-500">
            {t('session.title', { count: sessions.length > 0 ? sessions.length : '' })}
          </h2>
          <div className="flex items-center gap-3 text-gray-400">
            <Search className="w-4 h-4 hover:text-gray-900 cursor-pointer transition-colors" />
            <MoreHorizontal className="w-4 h-4 hover:text-gray-900 cursor-pointer transition-colors" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4 bg-white dark:bg-neutral-900">
          {isLoadingSessions ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3.5 rounded-[8px]">
                  <Skeleton className="w-3.5 h-3.5 rounded-full shrink-0" />
                  <Skeleton className="h-4 w-32 rounded flex-1" />
                  <Skeleton className="w-3.5 h-3.5 rounded shrink-0" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <div
                onClick={() => activateSession(undefined)}
                className={`flex items-center gap-3 p-3.5 rounded-[8px] cursor-pointer transition-all text-[13px] group relative  ${!activeSession?.id ? 'bg-[#ebeaea] text-white shadow-xl shadow-black/10' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                <MessageSquareDiff
                  size={18}
                  className={`transition-colors flex-shrink-0 text-gray-400 dark:text-neutral-500`}
                />
                <span className="flex-1 truncate font-medium leading-tight text-gray-900 dark:text-neutral-100">
                  新对话
                </span>
              </div>

              {sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => activateSession(session.id)}
                  className={`flex items-center gap-3 p-3.5 rounded-[8px] cursor-pointer transition-all text-[13px] group relative ${activeSession?.id === session.id ? 'bg-[#ebeaea] text-white shadow-xl shadow-black/10' : 'hover:bg-gray-50 text-gray-600'}`}
                >
                  <Star
                    size={18}
                    className={`transition-colors flex-shrink-0 text-gray-400 dark:text-neutral-500`}
                  />
                  <span className="flex-1 truncate font-medium leading-tight text-gray-900 dark:text-neutral-100">
                    {session.title || t('session.untitledSession')}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session.id);
                    }}
                    className={`p-1 rounded-lg transition-all flex-shrink-0 ${activeSession?.id === session.id ? 'hover:bg-white/20 dark:hover:bg-white/10' : 'hover:bg-red-100 dark:hover:bg-red-950/30'}`}
                  >
                    <Trash2
                      className={`w-3.5 h-3.5 ${activeSession?.id === session.id ? 'text-gray-400 dark:text-neutral-500' : 'text-red-500 dark:text-red-400'}`}
                    />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </motion.aside>
  );
};

export default SessionAside;
