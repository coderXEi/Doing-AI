'use client';

import React, { memo } from 'react';
import { useTranslations } from 'next-intl';

interface HighInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
  placeholder?: string;
}

const HighInput = memo<HighInputProps>(
  ({ value, onChange, onSend, disabled = false, placeholder }) => {
    const t = useTranslations('workspace.chat');
    const resolvedPlaceholder = placeholder ?? t('inputPlaceholder');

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
        placeholder={resolvedPlaceholder}
        disabled={disabled}
        className="w-full h-32 p-4 text-[15px] resize-none outline-none text-gray-700 bg-transparent placeholder-gray-400 leading-relaxed disabled:opacity-50"
      />
    );
  },
);

HighInput.displayName = 'HighInput';

export default HighInput;
