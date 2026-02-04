import axios from 'axios';
import type { CreateAxiosDefaults } from 'axios';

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

// Centralised axios configuration ensures every request uses the same base URL and timeout.
const config: CreateAxiosDefaults = {
  baseURL: process.env.NEXT_PUBLIC_API_URL_PREFIX,
  timeout: 5000,
};

export const request = axios.create(config);

// Attach the bearer token to every request when present so protected endpoints stay accessible.
request.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

request.interceptors.response.use(
  (response) => {
    const contentType = response.headers?.['content-type'];
    if (contentType?.includes('text/event-stream') || response.request?.responseType === 'stream') {
      return response;
    }

    if (response.data.code === 200) {
      return response.data;
    }
    if (response.data.code === 403) {
      window.location.href = '/signin';
      return Promise.reject(response.data);
    }
  },
  (error) => {
    console.log('🚀 ~ log error ~:', error);

    // Force re-authentication when the token expires to maintain a clean session state.
    if (error.response?.status === 401) {
      window.location.href = '/signin'; // Redirect to sign-in page
    }
    return Promise.reject(error);
  },
);
