import { zh } from '@blocknote/core/locales';
import type { BlockNoteEditor, PartialBlock } from '@blocknote/core';
import { filterSuggestionItems } from '@blocknote/core/extensions';
import { defaultBlockSpecs } from '@blocknote/core';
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
import { useMemo, useEffect } from 'react';
import type { HocuspocusProvider } from '@hocuspocus/provider';
import type * as Y from 'yjs';
import { createCustomChatTransport } from './custom-chat-transport';
import { zh as aiZh } from '@blocknote/xl-ai/locales';
import { Mention } from '../_components/blocks/mention';
import { BlockNoteView } from '@blocknote/mantine';
import { useUser } from '@/provider/workspace';
import { cursorRender } from './cursor-render';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';
import '@blocknote/xl-ai/style.css';
import { styles } from './editor.style';
import { getToken } from '@/utils/request';

import { editorSchema } from './editor-schema';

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

  // 优先展示昵称，其次回退到用户名和邮箱。
  const userName = user?.nickName || user?.userName || user?.email || t('anonymous');
  const userAvatar = user?.avatar || '';
  const blockNoteTheme = theme === 'dark' ? 'dark' : 'light';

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
      schema: editorSchema,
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
        // @ts-expect-error BlockNote 对 provider.awareness 的类型约束比 Hocuspocus 更窄。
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
      domAttributes: {
        editor: {
          class: 'focus:outline-none',
          spellcheck: 'false',
        },
      },
    },
    [pageId, provider, doc, userName, randomColor],
  );

  // 监听编辑器内容变化
  useEffect(() => {
    if (!editor) return;

    if (onEditorReady) {
      onEditorReady(editor);
    }

    return undefined;
  }, [editor, onEditorReady]);

  return (
    <BlockNoteView
      className={styles.edit}
      editor={editor}
      theme={blockNoteTheme}
      formattingToolbar={false}
      slashMenu={false}
    >
      <FormattingToolbarWithAI editor={editor} />
      <AIMenuController aiMenu={CustomAIMenu} />
      <SuggestionMenuWithAI editor={editor} />
    </BlockNoteView>
  );
}
