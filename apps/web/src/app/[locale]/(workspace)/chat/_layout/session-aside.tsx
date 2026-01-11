import { Search, MessageSquare, Trash2, Star, MoreHorizontal, Plus } from 'lucide-react';
import { useChatStore } from '@/stores/chatStore';

const SessionAside = () => {
  // Use zustand store
  const { sessions, activeSession, deleteSession, isLoadingSessions, setActiveSession } =
    useChatStore();

  const handleDeleteSession = async (sessionId: string) => {
    if (confirm('确定要删除这个会话吗？')) {
      await deleteSession(sessionId);
    }
  };

  const handleNewSession = () => {
    setActiveSession(null);
  };

  return (
    <aside className="w-[260px] h-full flex flex-col bg-white border-l border-gray-100 overflow-hidden flex-shrink-0 select-none">
      <div className="p-5 flex items-center justify-between">
        <h2 className="font-bold text-xs uppercase tracking-[0.15em] text-gray-400">
          对话 {sessions.length}
        </h2>
        <div className="flex items-center gap-3 text-gray-400">
          <button
            type="button"
            onClick={handleNewSession}
            className="hover:text-gray-900 cursor-pointer transition-colors"
            title="新建对话"
          >
            <Plus className="w-4 h-4" />
          </button>
          <Search className="w-4 h-4 hover:text-gray-900 cursor-pointer transition-colors" />
          <MoreHorizontal className="w-4 h-4 hover:text-gray-900 cursor-pointer transition-colors" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
        {isLoadingSessions && (
          <div className="flex justify-center py-8">
            <div className="text-gray-400 text-sm">加载中...</div>
          </div>
        )}

        {!isLoadingSessions && sessions.length === 0 && (
          <div className="flex flex-col items-center py-8 text-gray-400">
            <MessageSquare className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-xs">发送消息自动创建会话</p>
          </div>
        )}

        {sessions.map((session) => (
          <div
            key={session.id}
            onClick={() => setActiveSession(session)}
            className={`flex items-center gap-3 p-3.5 rounded-[12px] cursor-pointer transition-all text-[13px] group relative ${activeSession?.id === session.id ? 'bg-[#ebeaea] text-white shadow-xl shadow-black/10' : 'hover:bg-gray-50 text-gray-600'}`}
          >
            <Star className={`w-3.5 h-3.5 transition-colors flex-shrink-0 text-gray-400`} />
            <span
              className="flex-1 truncate font-medium leading-tight"
              style={{
                color: '#000',
              }}
            >
              {session.title || '新会话'}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteSession(session.id);
              }}
              className={`p-1 rounded-lg transition-all flex-shrink-0 ${activeSession?.id === session.id ? 'hover:bg-white/20' : 'hover:bg-red-100'}`}
            >
              <Trash2
                className={`w-3.5 h-3.5 ${activeSession?.id === session.id ? 'text-gray-400' : 'text-red-500'}`}
              />
            </button>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default SessionAside;
