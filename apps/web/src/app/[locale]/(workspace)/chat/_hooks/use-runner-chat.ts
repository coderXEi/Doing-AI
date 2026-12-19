'use client';

import { useCallback, useRef, useState } from 'react';
import { XStream } from '@ant-design/x-sdk';
import { getToken } from '@/utils/request';

type RunnerChatPayload = {
  sessionId: string;
  content: string;
  model: string;
  temperature?: number;
  provider: string;
  chatId: string;
};

type UseRunnerChatOptions = {
  onStream: (chunk: any) => void;
  onFinally: (finallyText: string) => void;
  headers?: Record<string, string>;
};

const isAbortError = (error: unknown) =>
  error instanceof Error && (error.name === 'AbortError' || error.name === 'CanceledError');

export const useRunnerChat = (options: UseRunnerChatOptions) => {
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [resText, setResText] = useState('');
  const [streamText, setStreamText] = useState('');
  const { onStream, onFinally, headers: extraHeaders } = options;
  const abortControllerRef = useRef<AbortController | null>(null);

  const runChat = useCallback(
    async (payload: RunnerChatPayload) => {
      if (!payload.content.trim()) {
        return '';
      }

      setPrompt(payload.content);

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      setLoading(true);

      let fullContent = '';

      try {
        const token = getToken();
        const authHeaders: Record<string, string> = {};
        if (token) {
          authHeaders.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PROXY_API_URL}${process.env.NEXT_PUBLIC_API_URL_PREFIX}/ai/runner/chat`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...authHeaders,
              ...(extraHeaders || {}),
            },
            credentials: 'include',
            body: JSON.stringify(payload),
            signal: abortController.signal,
          },
        );

        if (response.status === 401 || response.status === 403) {
          window.location.href = '/signin';
          throw new Error(`Request unauthorized: ${response.status}`);
        }

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('text/event-stream')) {
          const errorBody = await response.json().catch(() => null);
          throw new Error(
            errorBody?.msg || errorBody?.message || `Request failed: ${response.status}`,
          );
        }

        if (!response.body) {
          throw new Error('Response body is null');
        }

        for await (const chunk of XStream({
          readableStream: response.body,
        })) {
          let data;
          if (chunk.event === 'error') {
            let errorPayload: any = null;
            try {
              errorPayload = JSON.parse(chunk.data);
            } catch {}
            throw new Error(errorPayload?.detail || errorPayload?.error || 'Stream error');
          }
          if (chunk.event === 'message') {
            try {
              data = JSON.parse(chunk.data);
              fullContent += data.token || '';
              setStreamText(fullContent);
            } catch (error) {}
            onStream?.(data);
          }
        }
        setResText(fullContent);
        return fullContent;
      } catch (error) {
        if (isAbortError(error)) {
          setResText(fullContent);
          return fullContent;
        }
        throw error;
      } finally {
        setLoading(false);
        abortControllerRef.current = null;
        onFinally?.(fullContent);
      }
    },
    [onStream, onFinally, extraHeaders],
  );

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setLoading(false);
    }
  }, []);

  return {
    runChat,
    cancel,
    loading,
    prompt,
    streamText,
    fullText: resText,
  };
};
