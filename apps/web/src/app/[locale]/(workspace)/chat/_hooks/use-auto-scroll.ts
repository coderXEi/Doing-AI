'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { VListHandle } from 'virtua';

const SCROLL_DEBOUNCE_MS = 80;
const AT_BOTTOM_THRESHOLD = 16;
const USER_SCROLL_IDLE_MS = 500;
const PROGRAMMATIC_SCROLL_COOLDOWN_MS = 120;

interface UseAutoScrollOptions {
  listRef: RefObject<VListHandle | null>;
  messageCount: number;
  lastMessageContentLength: number;
  isStreaming?: boolean;
  activeSessionId?: string;
}

interface UseAutoScrollResult {
  isAtBottom: boolean;
  handleScroll: () => void;
  scrollToBottom: (smooth?: boolean) => void;
}

export const useAutoScroll = ({
  listRef,
  messageCount,
  lastMessageContentLength,
  isStreaming,
  activeSessionId,
}: UseAutoScrollOptions): UseAutoScrollResult => {
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userScrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const programmaticScrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isProgrammaticScrollRef = useRef(false);
  const isStreamingRef = useRef(Boolean(isStreaming));
  const lastSessionIdRef = useRef<string | undefined>(activeSessionId);
  const pendingSessionScrollRef = useRef(false);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [isUserScrolling, setIsUserScrolling] = useState(false);

  const cleanupScrollTimer = useCallback(() => {
    if (scrollTimerRef.current) {
      clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = null;
    }
  }, []);

  const cleanupUserScrollTimer = useCallback(() => {
    if (userScrollTimerRef.current) {
      clearTimeout(userScrollTimerRef.current);
      userScrollTimerRef.current = null;
    }
  }, []);

  const cleanupProgrammaticScrollTimer = useCallback(() => {
    if (programmaticScrollTimerRef.current) {
      clearTimeout(programmaticScrollTimerRef.current);
      programmaticScrollTimerRef.current = null;
    }
  }, []);

  const markProgrammaticScroll = useCallback(() => {
    isProgrammaticScrollRef.current = true;
    cleanupProgrammaticScrollTimer();
    programmaticScrollTimerRef.current = setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, PROGRAMMATIC_SCROLL_COOLDOWN_MS);
  }, [cleanupProgrammaticScrollTimer]);

  const scrollToBottom = useCallback(
    (smooth: boolean = false) => {
      const list = listRef.current;
      const targetIndex = messageCount - 1;
      if (!list || targetIndex < 0) {
        return;
      }

      markProgrammaticScroll();
      requestAnimationFrame(() => {
        list.scrollToIndex(targetIndex, {
          align: 'end',
          smooth,
        });
      });
    },
    [listRef, markProgrammaticScroll, messageCount],
  );

  const handleScroll = useCallback(() => {
    if (!isProgrammaticScrollRef.current) {
      setIsUserScrolling(true);
      cleanupUserScrollTimer();
      userScrollTimerRef.current = setTimeout(() => {
        setIsUserScrolling(false);
        if (isStreamingRef.current) {
          scrollToBottom(false);
        }
      }, USER_SCROLL_IDLE_MS);
    }

    cleanupScrollTimer();
    scrollTimerRef.current = setTimeout(() => {
      const list = listRef.current;
      if (!list) return;
      const scrollOffset = list.scrollOffset ?? 0;
      const scrollSize = list.scrollSize ?? 0;
      const viewportSize = list.viewportSize ?? 0;
      const atBottom = scrollSize - scrollOffset - viewportSize <= AT_BOTTOM_THRESHOLD;
      setIsAtBottom(atBottom);
    }, SCROLL_DEBOUNCE_MS);
  }, [cleanupScrollTimer, cleanupUserScrollTimer, listRef, scrollToBottom]);

  useEffect(() => {
    if (activeSessionId === lastSessionIdRef.current) return;
    lastSessionIdRef.current = activeSessionId;
    pendingSessionScrollRef.current = true;
  }, [activeSessionId]);

  useEffect(() => {
    isStreamingRef.current = Boolean(isStreaming);
  }, [isStreaming]);

  useEffect(() => {
    if (!pendingSessionScrollRef.current) return;
    if (messageCount <= 0) return;
    pendingSessionScrollRef.current = false;
    scrollToBottom(false);
  }, [messageCount, scrollToBottom]);

  useEffect(() => {
    if (messageCount <= 0) return;
    if (!isStreamingRef.current) return;
    if (isUserScrolling) return;
    scrollToBottom(false);
  }, [isUserScrolling, lastMessageContentLength, messageCount, scrollToBottom]);

  useEffect(() => {
    return () => {
      cleanupScrollTimer();
      cleanupUserScrollTimer();
      cleanupProgrammaticScrollTimer();
    };
  }, [cleanupProgrammaticScrollTimer, cleanupScrollTimer, cleanupUserScrollTimer]);

  return {
    isAtBottom,
    handleScroll,
    scrollToBottom,
  };
};
