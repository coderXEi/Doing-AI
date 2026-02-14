'use client';

import { create } from 'zustand';
import type { BlockNoteEditor } from '@blocknote/core';
import * as srv from '@/services/document';

type WikiPage = Document.DocumentEntity;

type LoadingState = {
  pages: boolean;
  pinned: boolean;
  trash: boolean;
  detail: boolean;
  publish: boolean;
};

interface WikiState {
  pages: WikiPage[];
  pinnedPages: WikiPage[];
  trashPages: WikiPage[];
  pageDetail: WikiPage | null;
  pageDetailId: string | null;

  loading: LoadingState;
  editor: BlockNoteEditor<any, any, any> | null;

  setEditor: (editor: BlockNoteEditor<any, any, any> | null) => void;

  loadPages: () => Promise<void>;
  loadPinnedPages: () => Promise<void>;
  loadTrashPages: () => Promise<void>;
  loadPageDetail: (id: string) => Promise<WikiPage | undefined>;

  createPage: (data: Document.feature.create.Request) => Promise<WikiPage | undefined>;
  updatePage: (data: Document.feature.update.Request) => Promise<WikiPage | undefined>;
  removePage: (id: string) => Promise<void>;
  togglePin: (id: string, pinned: boolean) => Promise<void>;
  publishPage: (id: string) => Promise<Document.feature.publish.Response['data'] | undefined>;
  saveDocumentContent: (
    id: string,
    jsonContent: any,
  ) => Promise<Document.feature.saveContent.Response['data'] | undefined>;

  initStore: () => Promise<void>;
}

function normalizeListPayload(payload: any): WikiPage[] {
  if (!payload) return [];
  return payload.list ?? payload.items ?? payload ?? [];
}

export const useWikiStore = create<WikiState>((set, get) => ({
  pages: [],
  pinnedPages: [],
  trashPages: [],
  pageDetail: null,
  pageDetailId: null,
  loading: {
    pages: false,
    pinned: false,
    trash: false,
    detail: false,
    publish: false,
  },
  editor: null,

  setEditor: (editor) => set({ editor }),

  loadPages: async () => {
    set((state) => ({ loading: { ...state.loading, pages: true } }));
    try {
      const res = await srv.fetchPageList();
      const pages = normalizeListPayload((res as any)?.data);
      set((state) => ({
        pages,
        loading: { ...state.loading, pages: false },
      }));
    } catch (error) {
      console.error('Failed to load wiki pages:', error);
      set((state) => ({ loading: { ...state.loading, pages: false } }));
    }
  },

  loadPinnedPages: async () => {
    set((state) => ({ loading: { ...state.loading, pinned: true } }));
    try {
      const res = await srv.fetchPinnedPages();
      const pinnedPages = normalizeListPayload((res as any)?.data);
      set((state) => ({
        pinnedPages,
        loading: { ...state.loading, pinned: false },
      }));
    } catch (error) {
      console.error('Failed to load pinned wiki pages:', error);
      set((state) => ({ loading: { ...state.loading, pinned: false } }));
    }
  },

  loadTrashPages: async () => {
    set((state) => ({ loading: { ...state.loading, trash: true } }));
    try {
      const res = await srv.fetchTrashPages();
      const trashPages = normalizeListPayload((res as any)?.data);
      set((state) => ({
        trashPages,
        loading: { ...state.loading, trash: false },
      }));
    } catch (error) {
      console.error('Failed to load trash wiki pages:', error);
      set((state) => ({ loading: { ...state.loading, trash: false } }));
    }
  },

  loadPageDetail: async (id) => {
    set((state) => ({
      pageDetailId: id,
      pageDetail: state.pageDetailId === id ? state.pageDetail : null,
      loading: { ...state.loading, detail: true },
    }));
    try {
      const res = await srv.fetchPageDetail(id);
      const page = (res as any)?.data ?? null;
      set((state) => ({
        pageDetail: page,
        loading: { ...state.loading, detail: false },
      }));
      return page ?? undefined;
    } catch (error) {
      console.error('Failed to load wiki page detail:', error);
      set((state) => ({ loading: { ...state.loading, detail: false } }));
    }
  },

  createPage: async (data) => {
    try {
      const res = await srv.createPage(data);
      const page = (res as any)?.data;
      await get().loadPages();
      await get().loadPinnedPages();
      return page ?? undefined;
    } catch (error) {
      console.error('Failed to create wiki page:', error);
    }
  },

  updatePage: async (data) => {
    try {
      const res = await srv.updatePage(data);
      const updated = (res as any)?.data ?? null;
      if (updated) {
        set((state) => ({
          pageDetail:
            state.pageDetail && state.pageDetail.id === updated.id
              ? { ...state.pageDetail, ...updated }
              : state.pageDetail,
          pages: state.pages.map((page) =>
            page.id === updated.id ? { ...page, ...updated } : page,
          ),
          pinnedPages: state.pinnedPages.map((page) =>
            page.id === updated.id ? { ...page, ...updated } : page,
          ),
        }));
      } else {
        await get().loadPages();
        await get().loadPinnedPages();
      }
      return updated;
    } catch (error) {
      console.error('Failed to update wiki page:', error);
    }
  },

  removePage: async (id) => {
    try {
      await srv.removePage(id);
      await get().loadPages();
      await get().loadPinnedPages();
      await get().loadTrashPages();
    } catch (error) {
      console.error('Failed to remove wiki page:', error);
    }
  },

  togglePin: async (id, pinned) => {
    try {
      await srv.togglePinPage(id, pinned);
      await get().loadPages();
      await get().loadPinnedPages();
    } catch (error) {
      console.error('Failed to toggle wiki page pin:', error);
    }
  },

  publishPage: async (id) => {
    set((state) => ({ loading: { ...state.loading, publish: true } }));
    try {
      const res = await srv.publishPage(id);
      const payload = (res as any)?.data ?? undefined;
      if (payload?.version !== undefined) {
        set((state) => ({
          pageDetail:
            state.pageDetail && state.pageDetail.id === id
              ? { ...state.pageDetail, version: payload.version }
              : state.pageDetail,
        }));
      }
      await get().loadPages();
      await get().loadPinnedPages();
      set((state) => ({ loading: { ...state.loading, publish: false } }));
      return payload;
    } catch (error) {
      console.error('Failed to publish wiki page:', error);
      set((state) => ({ loading: { ...state.loading, publish: false } }));
    }
  },

  saveDocumentContent: async (id, jsonContent) => {
    const res = await srv.saveDocumentContent(id, jsonContent);
    return (res as Document.feature.saveContent.Response | undefined)?.data ?? undefined;
  },

  initStore: async () => {
    await Promise.all([get().loadPages(), get().loadPinnedPages(), get().loadTrashPages()]);
  },
}));
