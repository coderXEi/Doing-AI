import { zh } from '@blocknote/core/locales';
import type { BlockNoteEditor, PartialBlock } from '@blocknote/core';
import { filterSuggestionItems } from '@blocknote/core/extensions';
import {
  BlockNoteSchema,
  defaultBlockSpecs,
  createCodeBlockSpec,
  defaultInlineContentSpecs,
} from '@blocknote/core';
import {
  SuggestionMenuController,
  useCreateBlockNote,
  getDefaultReactSlashMenuItems,
  FormattingToolbar,
  FormattingToolbarController,
  getFormattingToolbarItems,
} from '@blocknote/react';
import {
  AIExtension,
  AIMenuController,
  AIToolbarButton,
  getAISlashMenuItems,
  AIMenu,
  getDefaultAIMenuItems,
} from '@blocknote/xl-ai';
import { useTranslations } from 'next-intl';

import { useTheme } from 'next-themes';

import * as React from 'react';
import { useMemo, useEffect, useRef } from 'react';
import type { HocuspocusProvider } from '@hocuspocus/provider';
import type * as Y from 'yjs';
import { createCustomChatTransport } from './custom-chat-transport';
import { zh as aiZh } from '@blocknote/xl-ai/locales';
import { Mention } from '../_components/blocks/mention';
import { BlockNoteView } from '@blocknote/mantine';
import { useUser } from '@/provider/workspace';
import { debounce } from '@/utils/debounce';
import { cursorRender } from './cursor-render';
import { codeBlockOptions } from '@blocknote/code-block';
import { toast } from 'sonner';
import { useWikiStore } from '@/stores/wiki';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';
import '@blocknote/xl-ai/style.css';
import { styles } from './editor.style';
import { getToken } from '@/utils/request';

interface EditorProps {
  pageId: string;
  initialContent?: PartialBlock[];
  doc: Y.Doc;
  provider: HocuspocusProvider;
  remoteUsers?: Map<number, { name: string; color: string }>;
  remoteCursors?: Map<
    number,
    { x: number; y: number; windowSize: { width: number; height: number } }
  >;
  onEditorReady: (editor: BlockNoteEditor<any, any, any>) => void;
}

const schema = BlockNoteSchema.create({
  inlineContentSpecs: {
    ...defaultInlineContentSpecs,
    mention: Mention,
  },
  blockSpecs: {
    ...defaultBlockSpecs,
    codeBlock: createCodeBlockSpec(codeBlockOptions),
  },
});

// Slash menu with the AI option added
function SuggestionMenuWithAI(props: { editor: BlockNoteEditor<any, any, any> }) {
  return (
    <SuggestionMenuController
      triggerCharacter="/"
      getItems={async (query) =>
        filterSuggestionItems(
          [...getAISlashMenuItems(props.editor), ...getDefaultReactSlashMenuItems(props.editor)],
          query,
        )
      }
    />
  );
}

const FormattingToolbarWithAI = React.memo(function FormattingToolbarWithAI({
  editor,
}: {
  editor: BlockNoteEditor<any, any, any>;
}) {
  return (
    <FormattingToolbarController
      formattingToolbar={() => (
        <FormattingToolbar>
          {getFormattingToolbarItems()}
          <AIToolbarButton key={`ai-button-${editor._tiptapEditor.view.state.selection.from}`} />
        </FormattingToolbar>
      )}
    />
  );
});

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
          // if (editor.getSelection()) {
          //   return [
          //     // Gets the default AI Menu items
          //     ...getDefaultAIMenuItems(editor, aiResponseStatus),
          //     // Adds our custom item to make the text more casual.
          //     // Only appears when the AI Menu is opened via the
          //     // Formatting Toolbar.
          //     makeInformal(editor),
          //   ];
          // } else {
          //   return [
          //     // Gets the default AI Menu items
          //     ...getDefaultAIMenuItems(editor, aiResponseStatus),
          //     // Adds our custom item to find related topics. Only
          //     // appears when the AI Menu is opened via the Slash
          //     // Menu.
          //     addRelatedTopics(editor),
          //   ];
          // }
        }
        // for other states, return the default items
        return getDefaultAIMenuItems(editor, aiResponseStatus);
      }}
    />
  );
}

export function Editor(props: EditorProps) {
  const { theme } = useTheme();
  const {
    pageId,
    doc,
    provider,
    remoteUsers = new Map(),
    remoteCursors = new Map(),
    onEditorReady,
  } = props;
  const user = useUser();
  const t = useTranslations('workspace.wiki');
  const saveDocumentContent = useWikiStore((state) => state.saveDocumentContent);

  // 获取真实用户名 - 优先使用 nickName，其次是 userName
  const userName = user?.nickName || user?.userName || user?.email || t('anonymous');
  const userAvatar = user?.avatar || '';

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
        ai: aiZh,
      },
      extensions: [
        AIExtension({
          //@ts-ignore
          transport: createCustomChatTransport({
            api: `${process.env.NEXT_PUBLIC_PROXY_API_URL}${process.env.NEXT_PUBLIC_API_URL_PREFIX}/ai/runner/augment/rewrite`,
            headers: {
              Authorization: `Bearer ${getToken()}`,
            },
            provider: 'deepseek',
            model: 'deepseek-chat',
          }),
        }),
      ],
      collaboration: {
        // @ts-ignore
        provider,
        fragment: doc.getXmlFragment(`document-collaborate-${pageId}`),
        user: {
          ...user,
          name: userName,
          color: randomColor,
          avatar: userAvatar,
        },
        renderCursor: cursorRender,
      },
      // 添加这个配置来改善响应性
      domAttributes: {
        editor: {
          class: 'focus:outline-none',
          spellcheck: 'false',
        },
      },
    },
    [pageId, provider, doc, userName, randomColor],
  );

  // 自动保存文档内容 - 带防抖（1秒）
  const saveContentRef = useRef<ReturnType<typeof debounce> | null>(null);

  // 创建防抖保存函数
  useEffect(() => {
    saveContentRef.current = debounce(async (content: any) => {
      try {
        await saveDocumentContent(pageId, content);
        toast.success(t('titleSaveSuccess'));
        console.log('Document content auto-saved');
      } catch (error) {
        console.error('Failed to auto-save document content:', error);
      }
    }, 1000);

    return () => {
      saveContentRef.current = null;
    };
  }, [pageId, saveDocumentContent, t]);

  // 监听编辑器内容变化
  useEffect(() => {
    if (!editor) return;

    // 将 editor 传递给父组件
    if (onEditorReady) {
      onEditorReady(editor);
    }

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

  return (
    <BlockNoteView
      className={styles.edit}
      editor={editor}
      // @ts-ignore
      theme={theme || 'light'}
      formattingToolbar={false}
      slashMenu={false}
    >
      <FormattingToolbarWithAI editor={editor} />
      <AIMenuController aiMenu={CustomAIMenu} />
      <SuggestionMenuWithAI editor={editor} />
    </BlockNoteView>
  );
}
