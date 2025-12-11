/**
 * @desc createAugmentAgent to ai
 * @auth mee-student
 */
import { convertToModelMessages, streamText, jsonSchema, tool, ToolSet } from 'ai';

export function injectDocumentStateMessages(messages: any[]): any[] {
  return messages.flatMap((message) => {
    if (message.role === 'user' && (message.metadata as any)?.documentState) {
      const documentState = (message.metadata as any).documentState as any;

      return [
        {
          role: 'assistant',
          id: `assistant-document-state-${message.id}`,
          parts: [
            ...(documentState.selection
              ? [
                  {
                    type: 'text' as const,
                    text: `This is the latest state of the selection (ignore previous selections, you MUST issue operations against this latest version of the selection): ${JSON.stringify(documentState.selectedBlocks)}`,
                  },
                  {
                    type: 'text' as const,
                    text: JSON.stringify(documentState.selectedBlocks),
                  },
                  {
                    type: 'text' as const,
                    text: `This is the latest state of the entire document (INCLUDING the selected text),
you can use this to find the selected text to understand the context (but you MUST NOT issue operations against this document, you MUST issue operations against the selection): ${JSON.stringify(documentState.blocks)}`,
                  },
                  {
                    type: 'text' as const,
                    text: JSON.stringify(documentState.blocks),
                  },
                ]
              : [
                  {
                    type: 'text' as const,
                    text: `There is no active selection. This is the latest state of the document (ignore previous documents, you MUST issue operations against this latest version of the document).
The cursor is BETWEEN two blocks as indicated by cursor: true.
${
  documentState.isEmptyDocument
    ? `Because the document is empty, YOU MUST first update the empty block before adding new blocks.`
    : "Prefer updating existing blocks over removing and adding (but this also depends on the user's question)."
}`,
                  },
                  {
                    type: 'text' as const,
                    text: JSON.stringify(documentState.blocks),
                  },
                ]),
          ],
        },
        message,
      ];
    }
    return [message];
  });
}

export function toolDefinitionsToToolSet(toolDefinitions: any): ToolSet {
  return Object.fromEntries(
    Object.entries(toolDefinitions).map(([name, definition]: any[]) => [
      name,
      tool({
        ...definition,
        inputSchema: jsonSchema(definition.inputSchema),
        outputSchema: jsonSchema(definition.outputSchema),
      }),
    ]),
  );
}

export const systemPrompt = `
You're manipulating a text document using HTML blocks.
Make sure to follow the json schema provided. When referencing ids they MUST be EXACTLY the same (including the trailing $).
List items are 1 block with 1 list item each, so block content \`<ul><li>item1</li></ul>\` is valid, but \`<ul><li>item1</li><li>item2</li></ul>\` is invalid. We'll merge them automatically.
For code blocks, you can use the \`data-language\` attribute on a <code> block (wrapped with <pre>) to specify the language.

If the user requests updates to the document, use the "applyDocumentOperations" tool to update the document.
---
IF there is no selection active in the latest state, first, determine what part of the document the user is talking about. You SHOULD probably take cursor info into account if needed.
  EXAMPLE: if user says "below" (without pointing to a specific part of the document) he / she probably indicates the block(s) after the cursor.
  EXAMPLE: If you want to insert content AT the cursor position (UNLESS indicated otherwise by the user), then you need \`referenceId\` to point to the block before the cursor with position \`after\` (or block below and \`before\`
---
`;

const createAugmentAgent = ({ model, messages, toolDefinitions }) => {
  return streamText({
    model,
    system: systemPrompt,
    messages: convertToModelMessages(injectDocumentStateMessages(messages)),
    tools: toolDefinitionsToToolSet(toolDefinitions),
    toolChoice: 'required',
  });
};

export default createAugmentAgent;
