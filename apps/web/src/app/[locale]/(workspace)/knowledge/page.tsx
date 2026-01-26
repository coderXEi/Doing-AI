'use client';

import React, { useState } from 'react';
import {
  Plus,
  ChevronDown,
  ChevronRight,
  FileText,
  Upload,
  Database,
  MessageSquare,
  Compass,
  Settings,
  ChevronLeft,
  PanelLeftClose,
  FolderUp,
  HardDrive,
} from 'lucide-react';

// --- Precise Stylized Icons for Action Cards ---
const FileIconBase = ({ gradient, children }: { gradient: string; children: React.ReactNode }) => (
  <div className="relative w-11 h-13 flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
    {/* Shadow layer */}
    <div className={`absolute -bottom-1 left-1 right-1 h-2 bg-black/5 blur-md rounded-full`} />
    {/* Main Shape */}
    <div
      className={`w-full h-full ${gradient} rounded-lg relative overflow-hidden flex items-center justify-center`}
    >
      {/* Folded corner effect */}
      <div className="absolute top-0 right-0 w-4 h-4 bg-white/30 rounded-bl-lg" />
      {children}
    </div>
  </div>
);

const NewDocIcon = () => (
  <FileIconBase gradient="bg-gradient-to-br from-[#d946ef] to-[#a21caf]">
    <Plus className="w-5 h-5 text-white" strokeWidth={3} />
  </FileIconBase>
);

const UploadFileIcon = () => (
  <FileIconBase gradient="bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8]">
    <Upload className="w-5 h-5 text-white" strokeWidth={3} />
  </FileIconBase>
);

const UploadFolderIcon = () => (
  <FileIconBase gradient="bg-gradient-to-br from-[#22c55e] to-[#15803d]">
    <div className="relative">
      <Upload className="w-5 h-5 text-white" strokeWidth={3} />
    </div>
  </FileIconBase>
);

// --- Main Application ---
const App: React.FC = () => {
  const [activeNav, setActiveNav] = useState<'chat' | 'knowledge'>('knowledge');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen w-full bg-white dark:bg-neutral-950 overflow-hidden font-['Inter',sans-serif] text-[#1a1d21] dark:text-neutral-100 select-none">
      {/* --- Global Module Switcher (Far Left) --- */}
      {/* --- Knowledge Base Sidebar --- */}
      <aside
        className={`h-full flex flex-col bg-[#f8f9fa] dark:bg-neutral-900 border-r border-gray-200/60 dark:border-neutral-800 transition-all duration-300 ease-in-out relative ${sidebarOpen ? 'w-[280px]' : 'w-0 overflow-hidden'}`}
      >
        <div className="p-6 pt-8 pr-4 flex justify-between items-start">
          <div className="min-w-0">
            <h1 className="text-[26px] font-bold tracking-tight mb-1 text-[#000] dark:text-neutral-100">
              知识库
            </h1>
            <p className="text-[12px] text-gray-400 dark:text-neutral-500 font-medium leading-tight opacity-80">
              管理你的工作、学习与生活知识。
            </p>
          </div>
          <button className="p-1.5 hover:bg-gray-200 dark:hover:bg-neutral-800 rounded-lg text-gray-400 dark:text-neutral-500 transition-colors flex-shrink-0">
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 px-2 space-y-1">
          {/* Menu Items */}
          <div className="flex items-center gap-3 p-2.5 px-3 rounded-xl bg-gray-200/50 cursor-pointer group">
            <div className="w-4 h-4 flex items-center justify-center">
              <ChevronRight className="w-3.5 h-3.5 text-gray-500 fill-gray-500" />
            </div>
            <span className="text-[14px] font-medium text-gray-800">首页</span>
          </div>

          <div className="flex items-center justify-between p-2.5 px-3 rounded-xl hover:bg-gray-200/30 dark:hover:bg-neutral-800/30 cursor-pointer text-gray-500 dark:text-neutral-400 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 flex items-center justify-center">
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 dark:text-neutral-500" />
              </div>
              <span className="text-[14px] font-medium">知识库</span>
            </div>
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
          </div>

          <div className="flex items-center gap-3 p-2.5 px-3 pl-10 rounded-xl hover:bg-gray-200/30 dark:hover:bg-neutral-800/30 cursor-pointer text-[#3b82f6] dark:text-blue-400 transition-colors">
            <FileText className="w-4.5 h-4.5" />
            <span className="text-[14px] font-medium">遇见测试</span>
          </div>
        </div>

        {/* Bottom Usage Stats */}
        <div className="p-5 border-t border-gray-200/30 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-gray-400 dark:text-neutral-500 uppercase tracking-tight">
              <span>文件用量</span>
              <span className="text-gray-900 dark:text-neutral-100 font-bold">
                0.0 KB{' '}
                <span className="text-gray-300 dark:text-neutral-400 font-normal">/ 10.0 MB</span>
              </span>
            </div>
            <div className="h-1.5 w-full bg-gray-200/60 dark:bg-neutral-700/60 rounded-full overflow-hidden">
              <div className="h-full bg-gray-300 dark:bg-neutral-600 w-0 rounded-full" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-gray-400 dark:text-neutral-500 uppercase tracking-tight">
              <span>向量存储</span>
              <span className="text-gray-900 dark:text-neutral-100 font-bold">
                0 <span className="text-gray-300 dark:text-neutral-400 font-normal">/ 100</span>
              </span>
            </div>
            <div className="h-1.5 w-full bg-gray-200/60 dark:bg-neutral-700/60 rounded-full overflow-hidden">
              <div className="h-full bg-gray-300 dark:bg-neutral-600 w-0 rounded-full" />
            </div>
          </div>
        </div>
      </aside>

      {/* --- Panel Toggle Handle --- */}
      <div
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="absolute top-1/2 -translate-y-1/2 left-[280px] z-10 w-4 h-12 flex items-center justify-center group cursor-pointer transition-all duration-300 ease-in-out"
        style={{ left: sidebarOpen ? 'calc(280px + 64px - 10px)' : '64px' }}
      >
        <div className="w-4 h-10 bg-gray-100 rounded-full border border-gray-200 flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
          <ChevronLeft
            className={`w-3 h-3 text-gray-500 transition-transform ${!sidebarOpen ? 'rotate-180' : ''}`}
          />
        </div>
      </div>

      {/* --- Main Content Area --- */}
      <main className="flex-1 bg-white dark:bg-neutral-950 overflow-y-auto z-0">
        <div className="max-w-4xl mx-auto px-12 pt-20">
          <h2 className="text-[32px] font-bold mb-12 text-[#111] dark:text-neutral-100">开始</h2>

          {/* Action Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* New Document Card */}
            <div className="group relative h-[160px] p-6 border border-gray-100 dark:border-neutral-800 rounded-[20px] bg-white dark:bg-neutral-900 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] dark:shadow-[0_2px_15px_-3px_rgba(0,0,0,0.3)] hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.4)] hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col">
              <span className="text-[16px] font-semibold text-gray-700 dark:text-neutral-200 tracking-tight">
                新建文稿
              </span>
              <div className="mt-auto self-end">
                <NewDocIcon />
              </div>
            </div>

            {/* Upload File Card */}
            <div className="group relative h-[160px] p-6 border border-gray-100 dark:border-neutral-800 rounded-[20px] bg-white dark:bg-neutral-900 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] dark:shadow-[0_2px_15px_-3px_rgba(0,0,0,0.3)] hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.4)] hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col">
              <span className="text-[16px] font-semibold text-gray-700 dark:text-neutral-200 tracking-tight">
                上传文件
              </span>
              <div className="mt-auto self-end">
                <UploadFileIcon />
              </div>
            </div>

            {/* Upload Folder Card */}
            <div className="group relative h-[160px] p-6 border border-gray-100 dark:border-neutral-800 rounded-[20px] bg-white dark:bg-neutral-900 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] dark:shadow-[0_2px_15px_-3px_rgba(0,0,0,0.3)] hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.4)] hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col">
              <span className="text-[16px] font-semibold text-gray-700 dark:text-neutral-200 tracking-tight">
                上传文件夹
              </span>
              <div className="mt-auto self-end">
                <UploadFolderIcon />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
