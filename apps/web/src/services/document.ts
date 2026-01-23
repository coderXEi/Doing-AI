import type { CreatePagePayload, PageGraphRes, PageListRes, UpdatePagePayload } from '@/types/api';
import { request } from '@/utils/request';

/**
 * Fetch the list of pages owned by the current workspace.
 * @returns Page metadata grouped in the backend response format.
 */
export const fetchPageList = async (): Promise<PageListRes> => {
  return await request.get('/feature/document');
};

/**
 * Fetch a single page by identifier so the editor can populate its content.
 */
export const fetchPageDetail = async (pageId: string) => {
  return await request.get(`/feature/document/${pageId}`);
};

/**
 * Soft delete a page using its identifier.
 * @param id Identifier provided by the client.
 */
export const removePage = async (id: string) => {
  return await request.delete(`/feature/document/${id}`);
};

/**
 * Permanently delete a page and all its associated data.
 * @param id Identifier provided by the client.
 */
export const permanentRemovePage = async (id: string) => {
  return await request.delete(`/feature/document/${id}/permanent`);
};

/**
 * Restore a soft-deleted page.
 * @param id Identifier of the deleted page.
 */
export const restorePage = async (id: string): Promise<any> => {
  return await request.put('/feature/document/restore', { id });
};

/**
 * Fetch the list of soft-deleted pages (trash).
 */
export const fetchTrashPages = async (): Promise<PageListRes> => {
  return await request.get('/feature/document/trash');
};

/**
 * Create a new page with the supplied payload.
 * @param data Minimal metadata needed to create the record.
 */
export const createPage = async (data: CreatePagePayload) => {
  return await request.post('/feature/document', data);
};

/**
 * Update an existing page with the latest title or content metadata.
 */
export const updatePage = async (data: UpdatePagePayload) => {
  return await request.put('/feature/document', data);
};

/**
 * Publish a page, incrementing its version number.
 * @param id Identifier of the page to publish.
 */
export const publishPage = async (id: string): Promise<any> => {
  return await request.post('/feature/document/publish', { id });
};

/**
 * Save document content (auto-save).
 * @param id Identifier of the document.
 * @param jsonContent BlockNote JSON content.
 */
export const saveDocumentContent = async (id: string, jsonContent: any): Promise<any> => {
  return await request.post('/feature/document/content', { id, jsonContent });
};

/**
 * Fetch the relationship graph so the UI can draw linked pages.
 */
export const fetchPageGraph = async (): Promise<PageGraphRes> => {
  return await request.get('/feature/document/graph');
};
