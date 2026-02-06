import type { BlockNoteEditor } from '@blocknote/core';
import { PDFExporter, pdfDefaultSchemaMappings } from '@blocknote/xl-pdf-exporter';
import { pdf } from '@react-pdf/renderer';
import { saveAs } from 'file-saver';
import { toast } from 'sonner';

export const exportMarkdown = async (
  editor: BlockNoteEditor<any, any, any> | null,
  title?: string,
) => {
  if (!editor) {
    toast.error('Editor not ready');
    return;
  }
  const markdown = await editor.blocksToMarkdownLossy(editor.document);
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  saveAs(blob, `${title || 'document'}.md`);
};

export const exportPdf = async (editor: BlockNoteEditor<any, any, any> | null, title?: string) => {
  if (!editor) {
    toast.error('Editor not ready');
    return;
  }
  const toastId = toast.loading('Exporting PDF...');
  try {
    // @ts-ignore editor.schema type
    const exporter = new PDFExporter(editor.schema, pdfDefaultSchemaMappings);
    const pdfDocument = await exporter.toReactPDFDocument(editor.document);
    const blob = await pdf(pdfDocument).toBlob();
    saveAs(blob, `${title || 'document'}.pdf`);
    toast.success('PDF exported successfully', { id: toastId });
  } catch (error) {
    console.error('Failed to export PDF:', error);
    toast.error('Failed to export PDF', { id: toastId });
  }
};
