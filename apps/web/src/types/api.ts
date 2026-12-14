/**
 * User related models.
 */
export interface User {
  username: string;
  email: string;
}
export interface CreateUserPayload {
  username: string;
  password: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginRes {
  access_token: string;
}

export interface CurrentUserRes {
  user: {
    id: string;
    userId: string;
    userName: string;
    nickName: string;
    email: string;
    avatar: string;
  };
}

/**
 * Personal-center payloads (mirrors `apps/server` `UpdateProfileDto` / `UpdatePwdDto`).
 */
export interface UpdateProfilePayload {
  nickName?: string;
  email?: string;
  phonenumber?: string;
  sex?: string;
  avatar?: string;
}

export interface UpdatePwdPayload {
  oldPassword: string;
  newPassword: string;
}

/**
 * Application related models.
 */
export type ApplicationType = 'vanilla' | 'react' | 'vue';

export interface ApplicationData {
  type: ApplicationType;
  appId: string;
  name: string;
  bugs: number;
  transactions: number;
  data: {
    date: string;
    resting: number;
  }[];
  createTime: Date;
}
/**
 * Application list response payload.
 */
export interface ApplicationListRes {
  data: { applications: ApplicationData[] };
}

/**
 * Payload for creating a new application.
 */
export interface CreateApplicationPayload {
  name: string;
  type: ApplicationType;
}

/**
 * Page related models.
 */
export interface Page {
  id: string;
  icon: string;
  title: string;
  version: number;
  delFlag: string;
  createTime: string;
}
/**
 * Payload for creating a page.
 */
export interface CreatePagePayload {
  icon: string;
  title: string;
}

/**
 * Payload for updating a page.
 */
export interface UpdatePagePayload {
  id: string;
  title: string;
}

/**
 * Payload for publishing a page.
 */
export interface PublishPagePayload {
  id: string;
}

/**
 * Payload for restoring a soft-deleted page.
 */
export interface RestorePagePayload {
  id: string;
}

/**
 * Page list response payload.
 */
export interface PageListRes {
  data: any;
}

/**
 * Page publish response payload.
 */
export interface PublishPageRes {
  data: {
    id: string;
    version: number;
    publishedAt: string;
  };
}

/**
 * Payload for saving document content.
 */
export interface SaveDocumentContentPayload {
  id: string;
  jsonContent: any;
}

/**
 * Save document content response payload.
 */
export interface SaveDocumentContentRes {
  data: {
    id: string;
    blockId: number;
    characterCount: number;
    wordCount: number;
    savedAt: string;
  };
}

/**
 * Page relationship graph response payload.
 */
export interface WithLinksPage extends Page {
  links: string[];
}
export interface PageGraphRes {
  data: WithLinksPage[];
}
