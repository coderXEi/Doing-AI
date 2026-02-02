import { request } from '@/utils/request';

/**
 * Fetch the list of pages owned by the current workspace.
 * @returns Page metadata grouped in the backend response format.
 */
export const fetchPageList = async (params: Document.feature.list.Request = {}): Promise<any> => {
  return await request.get('/feature/document', { params });
};

/**
 * Fetch a single page by identifier so the editor can populate its content.
 */
export const fetchPageDetail = async (id: string): Promise<Document.feature.detail.Response> => {
  return await request.get(`/feature/document/${id}`);
};

/**
 * Soft delete a page using its identifier.
 * @param id Identifier provided by the client.
 */
export const removePage = async (id: string): Promise<Document.feature.remove.Response> => {
  return await request.delete(`/feature/document/${id}`);
};

/**
 * Permanently delete a page and all its associated data.
 * @param id Identifier provided by the client.
 */
export const permanentRemovePage = async (
  id: string,
): Promise<Document.feature.permanentRemove.Response> => {
  return await request.delete(`/feature/document/${id}/permanent`);
};

/**
 * Restore a soft-deleted page.
 * @param id Identifier of the deleted page.
 */
export const restorePage = async (id: string): Promise<Document.feature.restore.Response> => {
  return await request.put('/feature/document/restore', { id });
};

/**
 * Fetch the list of soft-deleted pages (trash).
 */
export const fetchTrashPages = async (
  params: Document.feature.trash.Request = {},
): Promise<Document.feature.trash.Response> => {
  return await request.get('/feature/document/trash', { params });
};

/**
 * Create a new page with the supplied payload.
 * @param data Minimal metadata needed to create the record.
 */
export const createPage = async (
  data: Document.feature.create.Request,
): Promise<Document.feature.create.Response> => {
  return await request.post('/feature/document', data);
};

/**
 * Update an existing page with the latest title or content metadata.
 */
export const updatePage = async (
  data: Document.feature.update.Request,
): Promise<Document.feature.update.Response> => {
  return await request.put('/feature/document', data);
};

/**
 * Publish a page, incrementing its version number.
 * @param id Identifier of the page to publish.
 */
export const publishPage = async (id: string): Promise<Document.feature.publish.Response> => {
  return await request.post('/feature/document/publish', { id });
};

/**
 * Save document content (auto-save).
 * @param id Identifier of the document.
 * @param jsonContent BlockNote JSON content.
 */
export const saveDocumentContent = async (
  id: string,
  jsonContent: any,
): Promise<Document.feature.saveContent.Response> => {
  return await request.post('/feature/document/content', { id, jsonContent });
};

/**
 * Toggle document pin status.
 * @param id Identifier of the document.
 * @param pinned Pin status to set.
 */
export const togglePinPage = async (id: string, pinned: boolean): Promise<any> => {
  return await request.put(`/feature/document/${id}`, { id, pinned });
};

/**
 * Fetch the list of pinned documents.
 */
export const fetchPinnedPages = async (): Promise<any> => {
  return await request.get('/feature/document/pinned');
};
