// shadcn theme
import '@blocknote/shadcn/style.css';
// Language pack
import { zh } from '@blocknote/core/locales';
import type { BlockNoteEditor, PartialBlock } from '@blocknote/core';
import { filterSuggestionItems } from '@blocknote/core/extensions';
import { BlockNoteSchema, defaultBlockSpecs, defaultInlineContentSpecs } from '@blocknote/core';
import {
  SuggestionMenuController,
  useCreateBlockNote,
  getDefaultReactSlashMenuItems,
  FormattingToolbar,
  FormattingToolbarController,
  getFormattingToolbarItems,
} from '@blocknote/react';
import type { DefaultReactSuggestionItem } from '@blocknote/react';

import {
  AIExtension,
  AIMenuController,
  AIToolbarButton,
  getAISlashMenuItems,
  AIMenu,
  getDefaultAIMenuItems,
} from '@blocknote/xl-ai';

import { useQueryClient } from '@tanstack/react-query';
import { useMemo, useEffect, useCallback, useRef } from 'react';
import type { HocuspocusProvider } from '@hocuspocus/provider';
import { addRelatedTopics, makeInformal } from './customAIMenuItems';
import type * as Y from 'yjs';
import { createCustomChatTransport } from './custom-chat-transport';
import { en as aiEn } from '@blocknote/xl-ai/locales';
import '@blocknote/xl-ai/style.css';

import { Mention } from '@/blocks/mention';

import * as api from '@/services/document';
import type { User } from '@/types/api';
import { debounce } from '@/utils/debounce';

import { cursorRender } from './cursor-render';
import { BlockNoteView } from '@blocknote/shadcn';

interface DocEditorProps {
  pageId: string;
  initialContent?: PartialBlock[];
  doc: Y.Doc;
  provider: HocuspocusProvider;
}

const schema = BlockNoteSchema.create({
  inlineContentSpecs: {
    ...defaultInlineContentSpecs,
    mention: Mention,
  },
  blockSpecs: {
    ...defaultBlockSpecs,
  },
});

// Slash menu with the AI option added
function SuggestionMenuWithAI(props: { editor: BlockNoteEditor<any, any, any> }) {
  return (
    <SuggestionMenuController
      triggerCharacter="/"
      getItems={async (query) =>
        filterSuggestionItems(
          [
            ...getDefaultReactSlashMenuItems(props.editor),
            // add the default AI slash menu items, or define your own
            ...getAISlashMenuItems(props.editor),
          ],
          query,
        )
      }
    />
  );
}

function FormattingToolbarWithAI() {
  return (
    <FormattingToolbarController
      formattingToolbar={() => (
        <FormattingToolbar>
          {...getFormattingToolbarItems()}
          {/* Add the AI button */}
          <AIToolbarButton />
        </FormattingToolbar>
      )}
    />
  );
}

function CustomAIMenu() {
  return (
    <AIMenu
      items={(
        editor: BlockNoteEditor<any, any, any>,
        aiResponseStatus:
          | 'user-input'
          | 'thinking'
          | 'ai-writing'
          | 'error'
          | 'user-reviewing'
          | 'closed',
      ) => {
        if (aiResponseStatus === 'user-input') {
          // Returns different items based on whether the AI Menu was
          // opened via the Formatting Toolbar or the Slash Menu.
          if (editor.getSelection()) {
            return [
              // Gets the default AI Menu items
              ...getDefaultAIMenuItems(editor, aiResponseStatus),
              // Adds our custom item to make the text more casual.
              // Only appears when the AI Menu is opened via the
              // Formatting Toolbar.
              makeInformal(editor),
            ];
          } else {
            return [
              // Gets the default AI Menu items
              ...getDefaultAIMenuItems(editor, aiResponseStatus),
              // Adds our custom item to find related topics. Only
              // appears when the AI Menu is opened via the Slash
              // Menu.
              addRelatedTopics(editor),
            ];
          }
        }
        // for other states, return the default items
        return getDefaultAIMenuItems(editor, aiResponseStatus);
      }}
    />
  );
}

export function DocEditor(props: DocEditorProps) {
  const { pageId, doc, provider } = props;
  const queryClient = useQueryClient();
  const currentUser = queryClient.getQueryData<User>(['currentUser']);

  const randomColor = useMemo(() => {
    const storedColor = sessionStorage.getItem('user-color');
    if (storedColor) {
      return storedColor;
    }

    const color = `#${Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, '0')}`;
    sessionStorage.setItem('user-color', color);
    return color;
  }, []);

  const editor = useCreateBlockNote(
    {
      schema,
      dictionary: {
        ...zh,
        ai: aiEn, // add default translations for the AI extension
      },
      extensions: [
        AIExtension({
          transport: createCustomChatTransport({
            api: '/api/ai/runner/stream',
            providerId: 'deepseek',
            model: 'deepseek-chat',
            systemMessage: '你是一个专业的文档助手，帮助用户编写和优化文档内容。',
          }),
        }),
      ],
      collaboration: {
        provider,
        fragment: doc.getXmlFragment(`document-collaborate-${pageId}`),
        user: {
          name: 'admin',
          color: randomColor,
        },
        renderCursor: cursorRender,
      },
    },
    [pageId, provider, doc, currentUser],
  );

  // 自动保存文档内容 - 带防抖（1秒）
  const saveContentRef = useRef<ReturnType<typeof debounce> | null>(null);

  // 创建防抖保存函数
  useEffect(() => {
    saveContentRef.current = debounce(async (content: any) => {
      try {
        await api.saveDocumentContent(pageId, content);
        console.log('Document content auto-saved');
      } catch (error) {
        console.error('Failed to auto-save document content:', error);
      }
    }, 1000);

    return () => {
      saveContentRef.current = null;
    };
  }, [pageId]);

  // 监听编辑器内容变化
  useEffect(() => {
    if (!editor) return;

    const handleChange = () => {
      const content = editor.document;
      if (saveContentRef.current && content) {
        saveContentRef.current(content);
      }
    };

    editor.onEditorContentChange(handleChange);

    // BlockNote 的 onEditorContentChange 返回的是 unsubscribe 函数
    return () => {
      // 由于 BlockNote 的 API，这里不需要显式取消订阅
    };
  }, [editor]);

  const getMentionMenuItems = async (
    e: typeof editor,
    pageId?: string,
  ): Promise<DefaultReactSuggestionItem[]> => {
    const items: DefaultReactSuggestionItem[] = [];
    // Fetch remote pages
    const res = await api.fetchPageList();
    const pages = res.data.pages;

    for (const page of pages) {
      if (String(page.pageId) !== pageId) {
        items.push({
          icon: <span>{page.emoji}</span>,
          title: page.title,
          onItemClick: () => {
            e.insertInlineContent([
              {
                type: 'mention',
                props: {
                  id: String(page.pageId),
                  title: page.title,
                  icon: page.emoji,
                },
              },
              ' ',
            ]);
          },
        });
      }
    }

    return items;
  };

  return (
    <BlockNoteView editor={editor} theme="light" formattingToolbar={false} slashMenu={false}>
      <AIMenuController aiMenu={CustomAIMenu} />
      <SuggestionMenuWithAI editor={editor} />
      <FormattingToolbarWithAI />
      {/* <SuggestionMenuController
        triggerCharacter="@"
        getItems={async (query) => {
          const items = await getMentionMenuItems(editor, pageId);
          return filterSuggestionItems(items, query);
        }}
      /> */}
    </BlockNoteView>
  );
}
