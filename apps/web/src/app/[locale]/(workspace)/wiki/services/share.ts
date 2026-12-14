import { rawRequest } from '@/utils/request';

import type {
  ShareSettings,
  UpdateShareSettingsPayload,
  UpdateShareSettingsResult,
} from '../types/share';

const shareSettingsPath = (documentId: string) => `/documents/${documentId}/share/settings`;
const sharePasswordPath = (documentId: string) => `/documents/${documentId}/share/password`;

/**
 * 分享接口返回的是裸对象（非 `{ code: 200, data }` 约定），
 * 因此统一走 `rawRequest`，由请求层负责鉴权注入。
 */
export const fetchShareSettings = async (documentId: string): Promise<ShareSettings> => {
  return rawRequest.get<ShareSettings, ShareSettings>(shareSettingsPath(documentId));
};

export const updateShareSettings = async (
  documentId: string,
  payload: UpdateShareSettingsPayload,
): Promise<ShareSettings> => {
  const result = await rawRequest.put<UpdateShareSettingsResult, UpdateShareSettingsResult>(
    shareSettingsPath(documentId),
    payload,
  );
  return result.settings;
};

export const setSharePassword = async (
  documentId: string,
  password: string,
  hint?: string,
): Promise<void> => {
  await rawRequest.put<void, void>(sharePasswordPath(documentId), { password, hint });
};

export const clearSharePassword = async (documentId: string): Promise<void> => {
  await rawRequest.delete<void, void>(sharePasswordPath(documentId));
};
