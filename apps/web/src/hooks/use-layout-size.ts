'use client';

import { useState, useContext, createContext } from 'react';

interface UseLayoutSizeState {
  sizes: {
    left: number;
    right: number;
  };
  sizing: boolean;
}

interface UseLayoutSizeOptions {
  defaultLeft?: number;
  defaultRight?: number;
}

interface UseLayoutSizeContext extends UseLayoutSizeState {
  sizes: {
    left: number;
    right: number;
  };
  sizing: boolean;
  sizeState: UseLayoutSizeState;
  collapsed: {
    left: boolean;
    right: boolean;
  };
  onResize: (newSizes: { left: number; right: number }) => void;
  toggleCollapsed: (align: 'left' | 'right') => void;
  onChangeSizing: (sizing: boolean) => void;
}

export const SizeContext = createContext<UseLayoutSizeContext | null>(null);

export function useLayoutSizeValue(): UseLayoutSizeContext {
  const context = useContext(SizeContext);
  if (!context) {
    return {} as any;
  }
  return context;
}

export function useLayoutSize(options: UseLayoutSizeOptions): UseLayoutSizeContext {
  const [sizeState, setSizesState] = useState<UseLayoutSizeState>({
    sizes: {
      left: options.defaultLeft || 0,
      right: options.defaultRight || 0,
    },
    sizing: false,
  });

  const onChangeSizing = (sizing: boolean) => {
    setSizesState((prev) => ({
      ...prev,
      sizing,
    }));
  };

  const toggleCollapsed = (align: 'left' | 'right') => {
    setSizesState((prev) => {
      const defaultValue = align === 'left' ? options.defaultLeft : options.defaultRight;
      const value = prev.sizes[align] === 0 ? defaultValue : 0;
      return {
        ...prev,
        sizes: {
          ...prev.sizes,
          [align]: value,
        },
      };
    });
  };

  const onResize = (newSizes: { left: number; right: number }) => {
    setSizesState((prev) => ({
      ...prev,
      sizes: {
        ...prev.sizes,
        ...newSizes,
      },
    }));
  };

  const leftCollapsed = sizeState.sizes.left === 0;
  const rightCollapsed = sizeState.sizes.right === 0;

  return {
    sizing: sizeState.sizing,
    sizes: sizeState.sizes,
    sizeState,
    collapsed: { left: leftCollapsed, right: rightCollapsed },
    onResize,
    toggleCollapsed,
    onChangeSizing,
  };
}
