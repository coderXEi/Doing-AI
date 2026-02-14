'use client';
import { LeftAside } from './_layout/left-aside';
import { Aside } from './_layout/right-aside';
import { useEffect } from 'react';
import { Splitter } from 'antd';
import { useLayoutSize, SizeContext } from '@/hooks/use-layout-size';
import { useWikiStore } from '@/stores/wiki';

const { Panel } = Splitter;

const defaultSizes = {
  left: 260,
  right: 0,
};

export default function WikiLayout({ children }: { children: React.ReactNode }) {
  const { initStore } = useWikiStore();
  const { sizes, sizing, onChangeSizing, sizeState, collapsed, onResize, toggleCollapsed } =
    useLayoutSize({
      defaultLeft: defaultSizes.left,
      defaultRight: defaultSizes.right,
    });

  useEffect(() => {
    initStore();
  }, [initStore]);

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
          <LeftAside />
        </Panel>
        <Panel collapsible={{ start: collapsed.left, end: collapsed.left }}>{children}</Panel>
        <Panel max={360} min={280} size={sizes.right}>
          <Aside />
        </Panel>
      </Splitter>
    </SizeContext.Provider>
  );
}
