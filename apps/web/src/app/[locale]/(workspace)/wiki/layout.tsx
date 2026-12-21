'use client';
import { LeftAside } from './_layout/left-aside';
import { Aside } from './_layout/right-aside';
import { useEffect, useRef } from 'react';
import { Splitter } from 'antd';
import { useTranslations } from 'next-intl';
import { useLayoutSize, SizeContext } from '@/hooks/use-layout-size';
import { useWikiStore } from '@/stores/wiki';
import { useWorkspaceNavigationHidden } from '@/provider/workspace-chrome';
import { SidebarExpandHandle } from '../_layout/sidebar-expand-handle';

const { Panel } = Splitter;

const defaultSizes = {
  left: 260,
  right: 0,
};

const animatedPanelStyle = (sizing: boolean): React.CSSProperties => ({
  transition: sizing ? 'none' : 'flex-basis 0.3s ease-in-out',
});

export default function WikiLayout({ children }: { children: React.ReactNode }) {
  const { initStore } = useWikiStore();
  const t = useTranslations('workspace.sidebar');
  const { sizes, sizing, onChangeSizing, sizeState, collapsed, onResize, toggleCollapsed } =
    useLayoutSize({
      defaultLeft: defaultSizes.left,
      defaultRight: defaultSizes.right,
    });
  // Keep the sidebar content at its last expanded width while the panel animates
  // closed, so labels clip with the panel instead of wrapping into a narrow column.
  const lastLeftWidth = useRef(sizes.left || defaultSizes.left);
  if (sizes.left > 0) {
    lastLeftWidth.current = sizes.left;
  }
  useWorkspaceNavigationHidden(collapsed.left);

  useEffect(() => {
    initStore();
  }, [initStore]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.altKey && event.code === 'Comma') {
        event.preventDefault();
        toggleCollapsed('left');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleCollapsed]);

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
        <Panel max={360} min={280} size={sizes.left} style={animatedPanelStyle(sizing)}>
          <div className="h-full overflow-hidden" style={{ width: lastLeftWidth.current }}>
            <LeftAside />
          </div>
        </Panel>
        <Panel className="grow! basis-0!">{children}</Panel>
        <Panel max={360} min={280} size={sizes.right} style={animatedPanelStyle(sizing)}>
          <Aside />
        </Panel>
      </Splitter>
      {collapsed.left && (
        <SidebarExpandHandle label={t('expandSidebar')} onClick={() => toggleCollapsed('left')} />
      )}
    </SizeContext.Provider>
  );
}
