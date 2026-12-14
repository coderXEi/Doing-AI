import axios from 'axios';
import type { CreateAxiosDefaults, InternalAxiosRequestConfig } from 'axios';

export function getToken() {
  if (typeof window === 'undefined') return;

  const localToken = localStorage.getItem('token');
  if (localToken) {
    return localToken;
  }

  const cookies = document.cookie.split('; ').reduce(
    (acc, item) => {
      const [name, value] = item.split('=');
      acc[name.trim()] = value;
      return acc;
    },
    {} as Record<string, string>,
  );

  const sessionKey = Object.keys(cookies).find((name) => name.endsWith('session_data'));
  if (sessionKey) return cookies[sessionKey];
}

const config: CreateAxiosDefaults = {
  baseURL: process.env.NEXT_PUBLIC_API_URL_PREFIX,
  timeout: 5000,
};

/**
 * 统一的鉴权注入：所有实例都从这里拿 token，避免组件里重复读写 localStorage。
 * TODO: 后端启用 better-auth HttpOnly session 后，这里可以整体移除 Authorization。
 */
const injectAuthorization = (requestConfig: InternalAxiosRequestConfig) => {
  const token = getToken();
  if (token) {
    requestConfig.headers.Authorization = `Bearer ${token}`;
  }
  return requestConfig;
};

/** 业务实例：约定响应体为 `{ code: 200, data }`，成功后自动解包 */
export const request = axios.create(config);

request.interceptors.request.use(injectAuthorization);

request.interceptors.response.use(
  (response) => {
    const contentType = response.headers?.['content-type'];
    const isEventStream =
      (typeof contentType === 'string' && contentType.includes('text/event-stream')) ||
      (Array.isArray(contentType) &&
        contentType.some((item) => item.includes('text/event-stream'))) ||
      response.request?.responseType === 'stream';

    if (isEventStream) {
      return response;
    }

    const { data } = response;

    if (data.code === 200) {
      return data;
    }

    if (data.code === 403) {
      window.location.href = '/signin';
    }

    return Promise.reject(data);
  },
  (error) => {
    console.log('🚀 ~ log error ~:', error);

    if (error.response?.status === 401) {
      window.location.href = '/signin';
    }
    return Promise.reject(error);
  },
);

/**
 * 原始实例：用于响应体本身就是业务数据的接口。
 *
 * 例如文档访问接口直接返回 `{ accessible, code: AccessCode, message }`，
 * 其中 `code` 是 `'GRANTED'` / `'PASSWORD_REQUIRED'` 这类业务字符串，
 * 若走 `request` 会被 `code === 200` 误判为失败。
 *
 * 该实例只负责注入 Authorization 与 Cookie 凭据，原样返回 `response.data`。
 */
export const rawRequest = axios.create({ ...config, withCredentials: true });

rawRequest.interceptors.request.use(injectAuthorization);

rawRequest.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error),
);
