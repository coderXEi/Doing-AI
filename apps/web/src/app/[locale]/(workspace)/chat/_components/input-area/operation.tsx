'use client';

import React, { memo } from 'react';
import { useTranslations } from 'next-intl';
import {
  Plus,
  ChevronDown,
  Send,
  ChevronRight,
  Paperclip,
  BookOpen,
  Layout,
  Globe,
  Settings2,
  Trash2,
  Brain,
  Loader2,
} from 'lucide-react';

interface OperationProps {
  onSend: () => void;
  onAbort?: () => void;
  isSending?: boolean;
  hasContent?: boolean;
  disabled?: boolean;
  usageCount?: number;
}

const Operation = memo<OperationProps>(
  ({
    onSend,
    onAbort,
    isSending = false,
    hasContent = false,
    disabled = false,
    usageCount = 0,
  }) => {
    const t = useTranslations('workspace.chat');
    const handleSendClick = () => {
      if (isSending) {
        onAbort?.();
        return;
      }
      onSend();
    };

    const isDisabled = isSending ? !onAbort : disabled || !hasContent;

    return (
      <div className="flex items-center justify-between mb-2 mr-2">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <button
            type="button"
            className="p-2 hover:bg-white hover:shadow-sm rounded-[8px] transition-all group active:scale-95"
          >
            <div className="w-6 h-6 bg-pink-500 rounded-lg flex items-center justify-center shadow-lg shadow-pink-500/20">
              <Settings2 className="w-3.5 h-3.5 text-white" />
            </div>
          </button>
          <button
            type="button"
            className="p-2 hover:bg-white hover:shadow-sm rounded-[8px] text-gray-500 transition-all active:scale-95"
          >
            <Trash2 className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            className="p-2 hover:bg-white hover:shadow-sm rounded-[8px] text-gray-400 transition-all active:scale-95"
          >
            <Globe className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            className="p-2 hover:bg-white hover:shadow-sm rounded-[8px] text-gray-400 transition-all active:scale-95"
          >
            <Layout className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <div className="w-px h-5 bg-gray-200 mx-2" />
          <button
            type="button"
            className="p-2 hover:bg-white hover:shadow-sm rounded-[8px] text-gray-500 transition-all active:scale-95"
          >
            <Paperclip className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            className="p-2 hover:bg-white hover:shadow-sm rounded-[8px] text-gray-500 transition-all active:scale-95"
          >
            <BookOpen className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            className="p-2 hover:bg-white hover:shadow-sm rounded-[8px] text-gray-500 transition-all active:scale-95"
          >
            <Brain className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            className="p-2 hover:bg-white hover:shadow-sm rounded-[8px] text-gray-400 transition-all active:scale-95"
          >
            <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
          </button>

          <div className="ml-3 flex items-center gap-2 bg-white border border-gray-200 px-3 py-1.5 rounded-2xl shadow-sm text-[12px] text-gray-600 font-bold whitespace-nowrap">
            <span className="text-base leading-none">😜</span>
            <span>{t('usage', { count: usageCount })}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="p-2.5 hover:bg-white hover:shadow-md rounded-[8px] border border-gray-200/50 text-gray-400 transition-all active:scale-90 bg-white/50"
          >
            <Plus className="w-5 h-5" strokeWidth={2.5} />
          </button>
          <button
            type="button"
            onClick={handleSendClick}
            disabled={isDisabled}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-[8px] shadow-lg transition-all active:scale-95 font-bold text-sm disabled:opacity-50 ${hasContent || isSending ? 'bg-black text-white shadow-black/20' : 'bg-white text-gray-400 border border-gray-200 shadow-gray-100'}`}
          >
            {isSending ? (
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.5} />
            ) : (
              <Send className="w-4 h-4" strokeWidth={2.5} />
            )}
            <div className="w-px h-4 bg-current opacity-20" />
            <ChevronDown className="w-4 h-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    );
  },
);

Operation.displayName = 'Operation';

export default Operation;
