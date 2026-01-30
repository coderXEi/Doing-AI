'use client';
import { useEffect, useState } from 'react';
import { Splitter } from 'antd';
import ChatAside from './_layout/chat-aside';
import SessionAside from './_layout/session-aside';
import { useChatStore } from '@/stores/chat';

const { Panel } = Splitter;

const defaultSizes = {
  left: 280,
  right: 260,
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const { iniStore } = useChatStore();
  const [isResizing, setIsResizing] = useState(false);
  const [sizes, setSizes] = useState({
    left: defaultSizes.left,
    right: defaultSizes.right,
  });

  useEffect(() => {
    iniStore();
  }, [iniStore]);

  const toggle = (align: 'left' | 'right') => {
    if (sizes[align] === 0) {
      setSizes((prev) => ({
        ...prev,
        [align]: defaultSizes[align],
      }));
    } else {
      setSizes((prev) => ({
        ...prev,
        [align]: 0,
      }));
    }
  };

  return (
    <Splitter
      onResizeStart={() => setIsResizing(true)}
      onResizeEnd={() => setIsResizing(false)}
      styles={{
        panel: {
          overflow: 'hidden',
          transition: isResizing ? 'none' : 'all 0.3s ease-in-out',
        },
      }}
      onResize={(val) => {
        const [left, center, right] = val;
        setSizes({
          left,
          right,
        });
      }}
    >
      <Panel max={360} min={280} collapsible size={sizes.left}>
        <ChatAside toggle={toggle} />
      </Panel>
      <Panel>{children}</Panel>
      <Panel max={360} min={280} collapsible size={sizes.right}>
        <SessionAside />
      </Panel>
    </Splitter>
  );
}
