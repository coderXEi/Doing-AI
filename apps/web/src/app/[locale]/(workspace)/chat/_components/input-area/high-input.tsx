'use client';

import React, { memo } from 'react';

interface HighInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
  placeholder?: string;
}

const HighInput = memo<HighInputProps>(
  ({ value, onChange, onSend, disabled = false, placeholder = '输入聊天内容，按 ⌘ ↵ 发送...' }) => {
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (!disabled) {
          onSend();
        }
      }
    };

    return (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full h-32 p-4 text-[15px] resize-none outline-none text-gray-700 bg-transparent placeholder-gray-400 leading-relaxed disabled:opacity-50"
      />
    );
  },
);

HighInput.displayName = 'HighInput';

export default HighInput;
