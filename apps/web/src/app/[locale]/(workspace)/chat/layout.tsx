'use client';
import { useEffect } from 'react';
import { Splitter } from 'antd';
import ChatAside from './_layout/chat-aside';
import SessionAside from './_layout/session-aside';
import { useChatStore } from '@/stores/chat';
import { useLayoutSize, SizeContext } from '@/hooks/use-layout-size';

const { Panel } = Splitter;

const defaultSizes = {
  left: 280,
  right: 260,
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const { iniStore } = useChatStore();
  const { sizes, sizing, onChangeSizing, sizeState, collapsed, onResize, toggleCollapsed } =
    useLayoutSize({
      defaultLeft: defaultSizes.left,
      defaultRight: defaultSizes.right,
    });

  useEffect(() => {
    iniStore();
  }, [iniStore]);

  return (
    <SizeContext.Provider
      value={{
        sizes,
        sizing,
        onChangeSizing,
        sizeState,
        collapsed,
        onResize,
        toggleCollapsed,
      }}
    >
      <Splitter
        onResizeStart={() => onChangeSizing(true)}
        onResizeEnd={() => onChangeSizing(false)}
        styles={{
          panel: {
            overflow: 'hidden',
            transition: sizing ? 'none' : 'all 0.3s ease-in-out',
          },
        }}
        onResize={(val) => {
          const [left, center, right] = val;
          onResize({
            left,
            right,
          });
        }}
      >
        <Panel max={360} min={280} size={sizes.left}>
          <ChatAside />
        </Panel>
        <Panel collapsible={{ start: collapsed.left, end: collapsed.left }}>{children}</Panel>
        <Panel max={360} min={280} size={sizes.right}>
          <SessionAside />
        </Panel>
      </Splitter>
    </SizeContext.Provider>
  );
}
