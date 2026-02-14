'use client';

import React, { memo } from 'react';
import HighInput from './high-input';
import Operation from './operation';

interface InputAreaProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onAbort?: () => void;
  isSending?: boolean;
  disabled?: boolean;
}

const InputArea = memo<InputAreaProps>(
  ({ value, onChange, onSend, onAbort, isSending = false, disabled = false }) => {
    return (
      <div className="p-6 md:px-3 pb-4 shrink-0 bg-white dark:bg-neutral-900">
        <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-[12px] shadow-2xl shadow-black/5 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
          <HighInput value={value} onChange={onChange} onSend={onSend} disabled={isSending} />
          <Operation
            onSend={onSend}
            onAbort={onAbort}
            isSending={isSending}
            hasContent={!!value.trim()}
            disabled={disabled}
          />
        </div>
      </div>
    );
  },
);

InputArea.displayName = 'InputArea';

export default InputArea;
export { HighInput, Operation };
