import axios from 'axios';

import type { AccessVerifyResponse } from '@/types/document-access';
import { rawRequest } from '@/utils/request';

const accessPath = (documentId: string) => `/documents/${documentId}/access`;
const verifyPasswordPath = (documentId: string) =>
  `/documents/${documentId}/access/verify-password`;

/**
 * 文档访问请求层。
 *
 * 使用 `rawRequest` 而非通用 `request`：访问接口的响应体本身就是
 * `AccessVerifyResponse`（`code` 为 `AccessCode` 业务字符串），
 * 不能被 `{ code: 200 }` 的通用解包逻辑拦截。
 * Authorization / Cookie 注入统一由请求层负责，组件与 Hook 不再碰 localStorage。
 */
export const isAbortError = (error: unknown): boolean =>
  axios.isCancel(error) || (error as { code?: string } | null | undefined)?.code === 'ERR_CANCELED';

/** 把请求异常翻译成可展示的文案，区分网络故障与服务端故障 */
export const describeAccessError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return '网络连接异常，请检查网络后重试';
    }
    const body = error.response.data as { message?: string } | undefined;
    return body?.message || '服务暂时不可用，请稍后重试';
  }
  return '操作失败，请稍后重试';
};

/** 校验当前用户对文档的访问权限 */
export const checkDocumentAccess = async (
  documentId: string,
  signal?: AbortSignal,
): Promise<AccessVerifyResponse> => {
  return rawRequest.get<AccessVerifyResponse, AccessVerifyResponse>(accessPath(documentId), {
    signal,
  });
};

/** 提交访问密码 */
export const verifyDocumentPassword = async (
  documentId: string,
  password: string,
): Promise<AccessVerifyResponse> => {
  return rawRequest.post<AccessVerifyResponse, AccessVerifyResponse>(
    verifyPasswordPath(documentId),
    {
      password,
    },
  );
};
