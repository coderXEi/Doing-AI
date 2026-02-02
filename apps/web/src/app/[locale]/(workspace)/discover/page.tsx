'use client';

import React, { useState } from 'react';
import {
  Search,
  Plus,
  MessageSquare,
  Database,
  Compass,
  Settings,
  PenLine,
  Home,
  Users,
  Puzzle,
  Box,
  Cpu,
  Github,
  Clock,
  ChevronRight,
  History,
  MoreHorizontal,
  User,
  Layout,
} from 'lucide-react';

// --- Types ---
interface AssistantCardProps {
  icon: string | React.ReactNode;
  title: string;
  author: string;
  desc: string;
  usage: string;
  tools?: string;
  date: string;
  category: string;
  isCustomIcon?: boolean;
}

// --- Card Component ---
const AssistantCard: React.FC<AssistantCardProps> = ({
  icon,
  title,
  author,
  desc,
  usage,
  tools,
  date,
  category,
  isCustomIcon,
}) => {
  return (
    <div className="flex flex-col bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 rounded-[20px] overflow-hidden hover:shadow-xl hover:shadow-gray-100 dark:hover:shadow-neutral-900/50 transition-all duration-300 group cursor-pointer h-full">
      <div className="p-5 flex-1">
        <div className="flex items-start justify-between mb-4">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner border border-gray-50 dark:border-neutral-700 ${isCustomIcon ? '' : 'bg-gray-50 dark:bg-neutral-800'}`}
          >
            {icon}
          </div>
          <Github className="w-5 h-5 text-gray-300 dark:text-neutral-600 hover:text-black dark:hover:text-white transition-colors" />
        </div>

        <div className="mb-2">
          <h3 className="text-[16px] font-bold text-gray-900 dark:text-neutral-100 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors truncate">
            {title}
          </h3>
          <p className="text-[12px] text-gray-400 dark:text-neutral-500 font-medium">{author}</p>
        </div>

        <p className="text-[13px] text-gray-500 dark:text-neutral-400 leading-relaxed line-clamp-2 mb-6 min-h-[40px]">
          {desc}
        </p>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2 py-1 bg-gray-50 dark:bg-neutral-800 rounded-lg text-[11px] font-bold text-gray-500 dark:text-neutral-400 border border-gray-100 dark:border-neutral-700">
            <Users className="w-3 h-3" />
            {usage}
          </div>
          {tools && (
            <div className="flex items-center gap-1 px-2 py-1 bg-gray-50 dark:bg-neutral-800 rounded-lg text-[11px] font-bold text-gray-500 dark:text-neutral-400 border border-gray-100 dark:border-neutral-700">
              <Puzzle className="w-3 h-3" />
              {tools}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 py-4 border-t border-gray-50 dark:border-neutral-800 flex items-center justify-between bg-gray-50/30 dark:bg-neutral-800/20">
        <div className="flex items-center gap-1.5 text-[11px] text-gray-400 dark:text-neutral-500 font-medium">
          <Clock className="w-3.5 h-3.5" />
          发布于 {date}
        </div>
        <span className="text-[11px] text-gray-400 dark:text-neutral-500 font-bold">
          {category}
        </span>
      </div>
    </div>
  );
};

// --- Main Application ---
const App: React.FC = () => {
  const [activeNav, setActiveNav] = useState<'chat' | 'knowledge' | 'discover'>('discover');
  const [activeTab, setActiveTab] = useState('首页');

  const tabs = [
    { name: '首页', icon: <Home className="w-4 h-4" /> },
    { name: '助手', icon: <Users className="w-4 h-4" /> },
    { name: 'MCP 插件', icon: <Puzzle className="w-4 h-4" /> },
    { name: '模型', icon: <Box className="w-4 h-4" /> },
    { name: '模型服务商', icon: <Cpu className="w-4 h-4" /> },
  ];

  const assistants = [
    {
      icon: '₿',
      title: '区块链金融专家',
      author: 'LiJian',
      desc: '深度解析区块链与金融创新，提供专业洞察与跨界思考。',
      usage: '1,295',
      tools: '2',
      date: '12 月 24, 2025',
      category: '通用',
    },
    {
      icon: '👨‍💻',
      title: '代码助手',
      author: '红',
      desc: '你的终极编程助手，用于编码、调试和改进软件。',
      usage: '342',
      date: '12 月 24, 2025',
      category: '编程',
    },
    {
      icon: '🩺',
      title: '医学知识助手',
      author: 'Bin Zhang',
      desc: '以通俗易懂的方式解释医学知识，专为程序猿设计。',
      usage: '93',
      date: '12 月 23, 2025',
      category: '教育',
    },
    {
      icon: '📱',
      title: 'React Native 编码指南',
      author: 'Gross Beat',
      desc: '你首选的 React Native 编码助手，用于 TypeScript 和 Expo 开发。',
      usage: '434',
      tools: '11',
      date: '12 月 23, 2025',
      category: '编程',
    },
    {
      icon: '🎲',
      title: '跑团叙事助手·青石',
      author: '243020969',
      desc: '专为跑团设计的叙事助手，提升场景转换与 NPC 互动。',
      usage: '2,572',
      date: '12 月 19, 2025',
      category: '游戏',
    },
    {
      icon: '🤡',
      title: '随便聊聊',
      author: 'Jimmy Lin',
      desc: '你的私人战略顾问，激发思维火花，提供人生和事业的深度洞察。',
      usage: '1,106',
      date: '12 月 18, 2025',
      category: '生活',
    },
    {
      icon: '📐',
      title: '错题拾遗',
      author: '周广宇',
      desc: '专注于识别和转写图片上的数学题目，帮助学生保存问题。',
      usage: '360',
      tools: '1',
      date: '12 月 17, 2025',
      category: '教育',
    },
    {
      icon: '📚',
      title: '沪初词导师',
      author: '周广宇',
      desc: '复习上海市初中英语考纲词汇的助手。',
      usage: '303',
      tools: '1',
      date: '12 月 17, 2025',
      category: '教育',
    },
  ];

  return (
    <div className="flex h-screen w-full bg-white dark:bg-neutral-950 overflow-hidden font-['Inter',sans-serif] text-[#1a1d21] dark:text-neutral-100 select-none">
      {/* --- Global Sidebar --- */}

      {/* --- Main Discover Area --- */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-neutral-950">
        {/* Header Section */}
        <header className="px-8 h-16 border-b border-gray-100 dark:border-neutral-800 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md z-20">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold dark:text-neutral-100">Marketplace</h1>
            <span className="text-gray-300 dark:text-neutral-700 font-light">/</span>
            <span className="text-xl font-normal text-gray-500 dark:text-neutral-400">
              Discover
            </span>
          </div>

          <div className="flex-1 max-w-2xl px-8">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-neutral-500 group-focus-within:text-black dark:group-focus-within:text-blue-400 transition-colors" />
              <input
                type="text"
                placeholder="搜索名称介绍或关键词..."
                className="w-full h-10 bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl pl-11 pr-12 text-sm text-neutral-900 dark:text-neutral-100 focus:ring-1 focus:ring-gray-200 dark:focus:ring-blue-500/30 placeholder-gray-400 dark:placeholder-neutral-500 transition-all"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 px-1.5 py-0.5 rounded-lg text-[10px] text-gray-400 dark:text-neutral-500 font-bold shadow-sm">
                ⌘ K
              </div>
            </div>
          </div>

          <button className="flex items-center gap-2 px-4 py-2 bg-[#1a1d21] text-white rounded-xl text-sm font-bold hover:bg-black transition-all active:scale-95 shadow-lg shadow-black/10">
            <PenLine className="w-4 h-4" />
            创作
          </button>
        </header>

        {/* Navigation Tabs */}
        <div className="px-8 border-b border-gray-50 dark:border-neutral-800 flex items-center gap-8 h-14 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={`flex items-center gap-2 h-full text-[14px] font-bold transition-all relative whitespace-nowrap px-1 ${activeTab === tab.name ? 'text-black dark:text-white' : 'text-gray-400 dark:text-neutral-500 hover:text-gray-600 dark:hover:text-neutral-400'}`}
            >
              {tab.icon}
              {tab.name}
              {activeTab === tab.name && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto px-8 py-10 bg-[#fdfdfd] dark:bg-neutral-950">
          <div className="max-w-[1400px] mx-auto">
            {/* Recommendation Header */}
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-[24px] font-bold text-gray-900 dark:text-neutral-100 tracking-tight">
                推荐助手
              </h2>
              <button className="flex items-center gap-1 text-sm text-gray-400 dark:text-neutral-500 hover:text-gray-700 dark:hover:text-neutral-300 font-bold transition-colors">
                发现更多
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {assistants.map((ast, i) => (
                <AssistantCard key={i} {...ast} />
              ))}

              {/* Extra rows to show scroll behavior and layout */}
              <AssistantCard
                icon="🕵️"
                title="历史推演专家"
                author="bigmogician Big Mogician"
                desc="擅长搜集正野史料，客观分析历史事件"
                usage="512"
                date="12 月 15, 2025"
                category="人文"
              />
              <AssistantCard
                icon={<PenLine className="w-6 h-6 text-blue-500" />}
                title="写作助手小社"
                author="天狼宋"
                desc="专业的写作辅助，提供创意和润色建议"
                usage="821"
                date="12 月 14, 2025"
                category="创作"
                isCustomIcon={true}
              />
              <AssistantCard
                icon="☢️"
                title="化工工艺设计"
                author="显熙 秦"
                desc="化工工艺设计工程师助手"
                usage="156"
                date="12 月 12, 2025"
                category="工程"
              />
              <AssistantCard
                icon="🤖"
                title="默认助手"
                author="Julie Neme"
                desc="全能型AI助手，随时待命"
                usage="9,999"
                date="12 月 10, 2025"
                category="通用"
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
