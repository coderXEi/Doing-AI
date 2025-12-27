'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Plus,
  MessageSquare,
  Code,
  Terminal,
  ChevronDown,
  ArrowUpCircle,
  LayoutGrid,
  Share2,
  Sidebar as SidebarIcon,
  Menu,
  Send,
  ChevronLeft,
  ChevronRight,
  Hash,
  Paperclip,
  BookOpen,
  Layout,
  Globe,
  Smile,
  Settings2,
  Trash2,
  Compass,
  Star,
  MoreHorizontal,
  Cpu,
  Sparkles,
  Zap,
  Brain,
} from 'lucide-react';

// --- Types ---
interface ChatItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  time: string;
  model: string;
  emoji?: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  avatar: string;
  page?: string;
  model?: string;
  tokens?: string;
}

// --- Main Application Component ---
const App: React.FC = () => {
  const [activeChat, setActiveChat] = useState('随便聊聊');
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  const chats: ChatItem[] = [
    {
      id: '1',
      name: '代码助手',
      icon: <Code className="w-5 h-5 text-indigo-500" />,
      time: '11:15',
      model: 'deepseek-chat',
    },
    {
      id: '2',
      name: '自定义助手',
      icon: <Terminal className="w-5 h-5 text-pink-500" />,
      time: '11:14',
      model: 'gpt-5-mini',
    },
  ];

  const sections = [
    {
      title: '本月',
      items: [
        { id: 1, text: '测试随机拆分三任务并顺序执行' },
        { id: 2, text: '分步执行算术运算' },
        { id: 3, text: '测试对话', active: true },
      ],
    },
    {
      title: '十一月',
      items: [{ id: 4, text: '对话测试' }],
    },
  ];

  return (
    <div className="flex h-screen w-full bg-[#f8f9fa] overflow-hidden font-['Inter',sans-serif] text-[#1a1d21]">
      {/* --- Left Sidebar --- */}
      <aside className="w-[280px] h-full flex flex-col bg-[#f8f9fa] border-r border-gray-200/60 select-none">
        {/* Sidebar Header */}
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-xl flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-white rounded-sm rotate-45" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Doing</h1>
          </div>
          <button className="p-2 hover:bg-gray-200 rounded-xl transition-all border border-gray-200/50 bg-white/50 shadow-sm">
            <Plus className="w-4 h-4 text-gray-700" strokeWidth={2.5} />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 pb-4">
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="搜索助手..."
              className="w-full bg-[#eef0f2] border-none rounded-xl py-2.5 pl-10 pr-12 text-sm focus:ring-2 focus:ring-blue-500/20 placeholder-gray-400 outline-none transition-all"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 bg-white/80 backdrop-blur px-1.5 py-0.5 rounded border border-gray-200 flex items-center gap-0.5 font-medium shadow-sm">
              ⌘ K
            </span>
          </div>
        </div>

        {/* Current Selection / Pinned */}
        <div className="px-2 mb-4">
          <div
            onClick={() => setActiveChat('随便聊聊')}
            className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all ${activeChat === '随便聊聊' ? 'bg-white shadow-md border border-gray-100 ring-1 ring-black/5' : 'hover:bg-gray-200/50'}`}
          >
            <div className="w-11 h-11 bg-orange-100 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-orange-200/50">
              🤡
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="text-sm font-semibold truncate">随便聊聊</div>
              <div className="text-[11px] text-gray-400 truncate">开启一段新的对话</div>
            </div>
          </div>
        </div>

        {/* Scrollable List */}
        <div className="flex-1 overflow-y-auto px-2 space-y-4">
          <div>
            <div className="flex items-center justify-between px-3 py-1 text-[11px] font-bold text-gray-400 uppercase tracking-widest cursor-pointer group hover:text-gray-600 transition-colors">
              <span className="flex items-center gap-1.5">
                默认列表 <ChevronDown className="w-3 h-3" />
              </span>
            </div>
            <div className="mt-2 space-y-1">
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => setActiveChat(chat.name)}
                  className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all ${activeChat === chat.name ? 'bg-white shadow-md border border-gray-100 ring-1 ring-black/5' : 'hover:bg-gray-200/50'}`}
                >
                  <div className="w-11 h-11 bg-gray-100 rounded-2xl flex items-center justify-center shadow-inner border border-gray-200/50 group">
                    {chat.icon}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm font-semibold truncate text-gray-700">
                        {chat.name}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">{chat.time}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-[10px] bg-white text-gray-500 px-1.5 py-0.5 rounded-lg border border-gray-200 flex items-center gap-1.5 shadow-sm">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${chat.model.includes('gpt') ? 'bg-emerald-400 ring-2 ring-emerald-400/20' : 'bg-blue-400 ring-2 ring-blue-400/20'}`}
                        />
                        {chat.model}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Promo Section */}
        <div className="p-4 mx-3 mb-4 bg-gradient-to-br from-gray-50 to-white rounded-3xl border border-gray-200/60 shadow-sm flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md border border-gray-100 text-gray-400">
            <ArrowUpCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-gray-800">升级专业版</h4>
            <p className="text-[10px] text-gray-500 leading-relaxed px-2">
              解锁更强大的模型能力与无限历史记录存储。
            </p>
          </div>
          <button className="w-full bg-[#1a1d21] text-white text-[11px] py-2.5 rounded-xl font-bold hover:bg-black transition-all transform hover:-translate-y-0.5 shadow-lg shadow-black/10 active:scale-95">
            查看方案
          </button>
        </div>
      </aside>

      {/* --- Main Chat Window --- */}
      <main className="flex-1 flex flex-col bg-white border-x border-gray-100 relative min-w-0">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-gray-50/50 backdrop-blur-md bg-white/80 sticky top-0 z-10">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-10 h-10 bg-orange-100 rounded-2xl flex items-center justify-center text-xl shadow-inner border border-orange-200/50">
              🤡
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm truncate">{activeChat}</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] bg-gray-50 text-gray-500 px-2 py-0.5 rounded-lg border border-gray-200 flex items-center gap-1.5 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ring-2 ring-emerald-400/20" />
                    gpt-5.1
                  </span>
                  <span className="text-[10px] bg-gray-50 text-gray-500 px-2 py-0.5 rounded-lg border border-gray-200 flex items-center gap-1.5 font-medium">
                    <Hash className="w-3 h-3 text-gray-400" />
                    20
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {[LayoutGrid, Share2, SidebarIcon, Menu].map((Icon, i) => (
              <button
                key={i}
                className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-500 transition-all active:scale-90"
              >
                <Icon className="w-5 h-5" strokeWidth={1.75} />
              </button>
            ))}
          </div>
        </header>

        {/* Messages List */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 md:px-24 py-12 space-y-16 scroll-smooth"
        >
          {/* User Message */}
          <div className="flex flex-col items-end gap-3 group">
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-end">
                <div className="bg-[#f2f4f7] px-6 py-4 rounded-[32px] rounded-tr-[8px] text-[15px] text-gray-800 max-w-xl shadow-sm leading-relaxed">
                  你输出100个字我看下流
                </div>
              </div>
              <img
                src="https://picsum.photos/id/64/100/100"
                className="w-10 h-10 rounded-full border-2 border-white shadow-md flex-shrink-0 mt-1"
                alt="user"
              />
            </div>
            <div className="flex items-center gap-2 text-[11px] text-gray-400 mr-14 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="hover:text-gray-600 p-1">
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span>2/2</span>
              <button className="hover:text-gray-600 p-1">
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Assistant Message */}
          <div className="flex flex-col gap-4 group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-orange-100 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 shadow-inner border border-orange-200/50">
                🤡
              </div>
              <span className="text-[13px] font-bold text-gray-400 uppercase tracking-wide">
                Lobe Assistant
              </span>
            </div>

            <div className="flex gap-6 pl-2">
              <div className="flex-1 space-y-6">
                <div className="text-[16px] leading-[1.8] text-gray-800 max-w-3xl font-normal text-justify">
                  这是测试输出流文本样用于检查显示稳定性哦希望传输没有丢失发生同时保证内容通顺自然不刻意堆砌空洞词句便于检脸界面渲染速度以及网络传输延迟指标。如果需要我可以重复试或者改变内容长度设置请告诉我你的要求好吗？我已为您准备好各种情景下的对话优化。
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[10px] bg-white text-gray-400 px-2 py-1 rounded-lg border border-gray-100 flex items-center gap-1.5 font-bold shadow-sm">
                    <Compass className="w-3 h-3" />
                    gpt-5-mini
                  </span>
                  <div className="flex-1 h-px bg-gradient-to-r from-gray-100 to-transparent" />
                  <span className="text-[10px] bg-white text-gray-400 px-2 py-1 rounded-lg border border-gray-100 flex items-center gap-1.5 font-bold shadow-sm">
                    <Hash className="w-3 h-3" />
                    2,483
                  </span>
                </div>
              </div>

              <div className="hidden sm:flex w-2 flex-col gap-2 py-1 flex-shrink-0">
                {Array.from({ length: 18 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 h-1 rounded-full ${i === 17 ? 'bg-black w-2 h-2' : 'bg-gray-200'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Input Area */}
        <div className="p-6 md:px-24 pb-10 flex-shrink-0 bg-white">
          <div className="bg-white border border-gray-200 rounded-[32px] shadow-2xl shadow-black/5 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="输入聊天内容，按 ⌘ ↵ 发送..."
              className="w-full h-32 p-6 text-[15px] resize-none outline-none text-gray-700 bg-transparent placeholder-gray-400 leading-relaxed"
            />

            <div className="flex items-center justify-between px-5 py-4 border-t border-gray-50 bg-[#fafafa]/80 backdrop-blur-sm">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                <button className="p-2 hover:bg-white hover:shadow-sm rounded-xl transition-all group active:scale-95">
                  <div className="w-6 h-6 bg-pink-500 rounded-lg flex items-center justify-center shadow-lg shadow-pink-500/20">
                    <Settings2 className="w-3.5 h-3.5 text-white" />
                  </div>
                </button>
                <button className="p-2 hover:bg-white hover:shadow-sm rounded-xl text-gray-500 transition-all active:scale-95">
                  <Trash2 className="w-5 h-5" strokeWidth={1.5} />
                </button>
                <button className="p-2 hover:bg-white hover:shadow-sm rounded-xl text-gray-400 transition-all active:scale-95">
                  <Globe className="w-5 h-5" strokeWidth={1.5} />
                </button>
                <button className="p-2 hover:bg-white hover:shadow-sm rounded-xl text-gray-400 transition-all active:scale-95">
                  <Layout className="w-5 h-5" strokeWidth={1.5} />
                </button>
                <div className="w-px h-5 bg-gray-200 mx-2" />
                <button className="p-2 hover:bg-white hover:shadow-sm rounded-xl text-gray-500 transition-all active:scale-95">
                  <Paperclip className="w-5 h-5" strokeWidth={1.5} />
                </button>
                <button className="p-2 hover:bg-white hover:shadow-sm rounded-xl text-gray-500 transition-all active:scale-95">
                  <BookOpen className="w-5 h-5" strokeWidth={1.5} />
                </button>
                <button className="p-2 hover:bg-white hover:shadow-sm rounded-xl text-gray-500 transition-all active:scale-95">
                  <Brain className="w-5 h-5" strokeWidth={1.5} />
                </button>
                <button className="p-2 hover:bg-white hover:shadow-sm rounded-xl text-gray-400 transition-all active:scale-95">
                  <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
                </button>

                <div className="ml-3 flex items-center gap-2 bg-white border border-gray-200 px-3 py-1.5 rounded-2xl shadow-sm text-[12px] text-gray-600 font-bold whitespace-nowrap">
                  <span className="text-base leading-none">😜</span>
                  <span>使用 922</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button className="p-2.5 hover:bg-white hover:shadow-md rounded-2xl border border-gray-200/50 text-gray-400 transition-all active:scale-90 bg-white/50">
                  <Plus className="w-5 h-5" strokeWidth={2.5} />
                </button>
                <button
                  className={`flex items-center gap-2 pl-5 pr-3 py-2.5 rounded-2xl shadow-lg transition-all active:scale-95 font-bold text-sm ${inputText.trim() ? 'bg-black text-white shadow-black/20' : 'bg-white text-gray-400 border border-gray-200 shadow-gray-100'}`}
                >
                  <Send className="w-4 h-4" strokeWidth={2.5} />
                  <div className="w-px h-4 bg-current opacity-20" />
                  <ChevronDown className="w-4 h-4" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* --- Right Sidebar (Topics) --- */}
      <aside className="w-[260px] h-full flex flex-col bg-white border-l border-gray-100 overflow-hidden flex-shrink-0 select-none">
        <div className="p-5 flex items-center justify-between">
          <h2 className="font-bold text-xs uppercase tracking-[0.15em] text-gray-400">话题 5</h2>
          <div className="flex items-center gap-3 text-gray-400">
            <Search className="w-4 h-4 hover:text-gray-900 cursor-pointer transition-colors" />
            <MoreHorizontal className="w-4 h-4 hover:text-gray-900 cursor-pointer transition-colors" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-8">
          {/* Default Topic */}
          <div className="flex items-center gap-3 p-3.5 rounded-2xl hover:bg-gray-50 cursor-pointer transition-all border border-transparent hover:border-gray-100 group">
            <div className="w-6 h-6 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center group-hover:border-gray-400 transition-colors">
              <Plus className="w-3 h-3 text-gray-300 group-hover:text-gray-400" />
            </div>
            <span className="flex-1 text-[13px] font-bold text-gray-600">默认话题</span>
            <span className="text-[10px] bg-gray-100 text-gray-400 px-2 py-0.5 rounded-lg font-bold">
              临时
            </span>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <div className="px-3 py-2 text-[10px] font-bold text-gray-300 mb-2 uppercase tracking-[0.2em]">
                {section.title}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl cursor-pointer transition-all text-[13px] group relative ${item.active ? 'bg-[#1a1d21] text-white shadow-xl shadow-black/10' : 'hover:bg-gray-50 text-gray-600'}`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 transition-colors ${item.active ? 'text-amber-400 fill-amber-400' : 'text-gray-200 group-hover:text-gray-400'}`}
                    />
                    <span className={`flex-1 truncate font-medium leading-tight`}>{item.text}</span>
                    {item.active && (
                      <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-blue-400" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom stats / indicator */}
        <div className="p-6 border-t border-gray-50 bg-[#fafafa]/50">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                总计消耗
              </span>
              <span className="text-[11px] font-bold text-gray-800">4.8k Tokens</span>
            </div>
            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
              <div className="bg-blue-500 h-full w-[40%] rounded-full shadow-sm" />
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default App;
