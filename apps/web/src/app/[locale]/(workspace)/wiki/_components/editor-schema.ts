import {
  BlockNoteSchema,
  defaultBlockSpecs,
  createCodeBlockSpec,
  defaultInlineContentSpecs,
} from '@blocknote/core';
import { codeBlockOptions } from '@blocknote/code-block';
import { Mention } from './blocks/mention';

export const editorSchema = BlockNoteSchema.create({
  inlineContentSpecs: {
    ...defaultInlineContentSpecs,
    mention: Mention,
  },
  blockSpecs: {
    ...defaultBlockSpecs,
    codeBlock: createCodeBlockSpec(codeBlockOptions),
  },
});
