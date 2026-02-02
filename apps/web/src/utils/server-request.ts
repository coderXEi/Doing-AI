'use server';
import axios from 'axios';
import { cookies, headers } from 'next/headers';

export async function getToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value ?? cookieStore.get('Authorization')?.value;
  return token;
}

export async function serverRequest() {
  const token = await getToken();
  const h: any = await headers();
  const axiosHeaders: Record<string, string> = {};
  h.forEach((value: any, key: string) => {
    if (!key.includes('host')) {
      axiosHeaders[key] = value;
    }
  });
  if (token) {
    axiosHeaders.Authorization = `Bearer ${token}`;
  }
  const instance = axios.create({
    baseURL: `${process.env.NEXT_PUBLIC_PROXY_API_URL}${process.env.NEXT_PUBLIC_API_URL_PREFIX}`,
    timeout: 5000,
    headers: axiosHeaders,
  });

  return instance;
}
