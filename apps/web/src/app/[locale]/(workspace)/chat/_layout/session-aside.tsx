import { Trash2, EllipsisVertical, Star, MessageSquareDiff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useChatStore } from '@/stores/chat';
import { removeSession } from '@/services/session';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const SessionAside = (props: any) => {
  const t = useTranslations('workspace.chat');
  const { sessions, chats, active, loadSessions, updateActive, loading } = useChatStore();
  const activeChat = chats.find((chat) => chat.id === active.chatId) || null;
  const activeSession = sessions.find((session) => session.id === active.sessionId) || null;
  const isLoadingSessions = loading.session || loading.chat;

  const onDeleteSession = async (sessionId: string) => {
    await removeSession(sessionId);
    if (activeSession?.id === sessionId) {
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
      sessionId,
    });
  };

  return (
    <aside className="size-full min-w-65 flex flex-col bg-white dark:bg-neutral-900 border-l border-gray-100 dark:border-neutral-800 overflow-hidden flex-shrink-0 select-none">
      <div className="size-full flex flex-col">
        <div className="p-5 flex items-center justify-between">
          <h2 className="font-bold text-xs uppercase tracking-[0.15em] text-gray-400 dark:text-neutral-500">
            {t('session.title', { count: sessions.length > 0 ? sessions.length : '' })}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4 bg-white dark:bg-neutral-900">
          {isLoadingSessions ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3.5 rounded-[6px]">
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
                className={`flex items-center gap-3 p-3.5 rounded-[6px] cursor-pointer transition-all text-[13px] group relative  ${!activeSession?.id ? 'bg-[#ebeaea] text-white shadow-xl shadow-black/10' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                <MessageSquareDiff
                  size={18}
                  className={`transition-colors flex-shrink-0 text-gray-400 dark:text-neutral-500`}
                />
                <span className="flex-1 truncate font-medium leading-tight text-gray-900 dark:text-neutral-100">
                  {t('session.newSession')}
                </span>
              </div>

              {sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => activateSession(session.id)}
                  className={`flex items-center gap-3 p-3.5 rounded-[6px] cursor-pointer transition-all text-[13px] group relative ${activeSession?.id === session.id ? 'bg-[#ebeaea] text-white shadow-xl shadow-black/10' : 'hover:bg-gray-50 text-gray-600'}`}
                >
                  <Star
                    size={18}
                    className={`transition-colors flex-shrink-0 text-gray-400 dark:text-neutral-500`}
                  />
                  <span className="flex-1 truncate font-medium leading-tight text-gray-900 dark:text-neutral-100">
                    {session.title || t('session.untitledSession')}
                  </span>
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
                          onDeleteSession(session.id);
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        {t('documentActions.delete')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </aside>
  );
};

export default SessionAside;
