import type { BlockNoteEditor } from '@blocknote/core';
import type { AIMenuSuggestionItem } from '@blocknote/xl-ai';
import { AIExtension, aiDocumentFormats } from '@blocknote/xl-ai';
import { RiApps2AddFill, RiEmotionHappyFill } from 'react-icons/ri';

// 自定义 AI 菜单项：将选中文本改写为更口语化的表达。
export const makeInformal = (editor: BlockNoteEditor): AIMenuSuggestionItem => ({
  key: 'make_informal',
  title: 'Make Informal',
  aliases: ['informal', 'make informal', 'casual'],
  icon: <RiEmotionHappyFill size={18} />,
  onItemClick: async () => {
    await editor.getExtension(AIExtension)?.invokeAI({
      userPrompt: 'Give the selected text a more informal (casual) tone',
      useSelection: true,
      streamToolsProvider: aiDocumentFormats.html.getStreamToolsProvider({
        defaultStreamTools: {
          add: false,
          delete: false,
          update: true,
        },
      }),
    });
  },
  size: 'small',
});

// 自定义 AI 菜单项：围绕当前内容补充相关主题。
export const addRelatedTopics = (editor: BlockNoteEditor): AIMenuSuggestionItem => ({
  key: 'add_related_topics',
  title: 'Add Related Topics',
  aliases: ['related topics', 'find topics'],
  icon: <RiApps2AddFill size={18} />,
  onItemClick: async () => {
    await editor.getExtension(AIExtension)?.invokeAI({
      userPrompt:
        'Think of some related topics to the current text and write a sentence about each',
      streamToolsProvider: aiDocumentFormats.html.getStreamToolsProvider({
        defaultStreamTools: {
          add: true,
          delete: false,
          update: false,
        },
      }),
    });
  },
  size: 'small',
});
