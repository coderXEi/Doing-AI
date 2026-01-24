/**
 * 虚拟滚动现在会抖动, 后面看下
 */
'use client';

import React, { forwardRef, memo, useCallback, useState } from 'react';
import { Virtuoso } from 'react-virtuoso';
import { MessageSquare } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { MessageBubble } from './message-bubble';
import { useVirtualizer } from '@tanstack/react-virtual';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface MessageListProps {
  messages: Message[];
  streamingContent: string;
  isSendingMessage: boolean;
  isLoadingMessages: boolean;
}

const ListContainer = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ style, ...props }, ref) => (
    <div
      ref={ref}
      style={{
        ...style,
        display: 'flex',
        flexDirection: 'column',
      }}
      {...props}
    />
  ),
);

ListContainer.displayName = 'ListContainer';

// 流式消息组件 - 独立 memo，只在 content 变化时重新渲染
const StreamingMessage = memo<{ content: string }>(({ content }) => (
  <div className="px-3 py-4">
    <MessageBubble role="assistant" content={content} isStreaming />
  </div>
));

StreamingMessage.displayName = 'StreamingMessage';

// 单个消息组件 - memo 化避免不必要的重渲染
const MessageItem = memo<{ message: Message }>(({ message }) => (
  <div className="px-3 py-4">
    <MessageBubble role={message.role} content={message.content || ''} />
  </div>
));

MessageItem.displayName = 'MessageItem';

const MessageList = memo<MessageListProps>(
  ({ messages, streamingContent, isSendingMessage, isLoadingMessages }) => {
    const t = useTranslations('workspace.chat');
    const parentRef = React.useRef(null);

    const rowVirtualizer = useVirtualizer({
      count: messages.length,
      getScrollElement: () => parentRef.current,
      estimateSize: () => 45,
    });

    // return (
    //   <>
    //     <div
    //       ref={parentRef}
    //       className="List"
    //       style={{
    //         height: `200px`,
    //         width: `400px`,
    //         overflow: 'auto',
    //       }}
    //     >
    //       <div
    //         style={{
    //           height: `${rowVirtualizer.getTotalSize()}px`,
    //           width: '100%',
    //           position: 'relative',
    //         }}
    //       >
    //         {rowVirtualizer.getVirtualItems().map((virtualRow) => (
    //           <div
    //             key={virtualRow.index}
    //             className={virtualRow.index % 2 ? 'ListItemOdd' : 'ListItemEven'}
    //             style={{
    //               position: 'absolute',
    //               top: 0,
    //               left: 0,
    //               width: '100%',
    //               height: `${virtualRow.size}px`,
    //               transform: `translateY(${virtualRow.start}px)`,
    //             }}
    //           >
    //             Row {virtualRow.index}
    //           </div>
    //         ))}
    //       </div>
    //     </div>
    //   </>
    // );

    const [items, setItems] = useState(Array.from({ length: 200 }, (_, i) => i));
    const followOutput = useCallback(
      (isAtBottom: boolean) => {
        if (isSendingMessage) return 'smooth';
        return isAtBottom ? 'smooth' : false;
      },
      [isSendingMessage],
    );
    // Footer 组件 - 渲染流式内容
    // const Footer = useCallback(() => {
    //   if (!isSendingMessage) return null;
    //   return <StreamingMessage content={streamingContent} />;
    // }, [isSendingMessage, streamingContent]);
    // 首次加载状态
    if (isLoadingMessages) {
      return (
        <div className="flex-1 flex justify-center items-center">
          <div className="text-gray-400 text-sm">{t('loadingMessages')}</div>
        </div>
      );
    }
    // 空状态
    if (!isLoadingMessages && messages.length === 0 && !isSendingMessage) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
          <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
          <p className="text-sm">{t('emptyTitle')}</p>
          <p className="text-xs mt-1">{t('emptySubtitle')}</p>
        </div>
      );
    }
    return (
      <Virtuoso
        // ref={virtuosoRef}
        // data={items}
        data={messages}
        components={{
          List: ListContainer,
          // Footer,
        }}
        itemContent={(index, message) => <MessageItem message={message} key={index} />}
        // itemContent={(index, item) => <div>Item {item}</div>}
        totalCount={1000}
        // computeItemKey={computeItemKey}
        // atBottomStateChange={handleAtBottomStateChange}
        // atBottomThreshold={100}
        // 禁用 followOutput，使用手动滚动控制
        followOutput={followOutput}
        // 初始滚动到底部
        initialTopMostItemIndex={items.length > 0 ? items.length - 1 : 0}
        className="flex-1 overflow-y-auto"
        style={{ height: '100%', overflowX: 'hidden' }}
      />
    );
  },
);

MessageList.displayName = 'MessageList';

export default MessageList;
