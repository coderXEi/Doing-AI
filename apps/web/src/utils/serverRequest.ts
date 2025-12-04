"use server"
import axios from "axios";
import type { CreateAxiosDefaults } from "axios";
import { cookies } from "next/headers";

export async function getToken() {
  const cookieStore = await cookies(); 
  const token = cookieStore.get("token")?.value ?? cookieStore.get("Authorization")?.value;
  return token;
}

export async function serverRequest() {
  const token = await getToken();
  const instance = axios.create({
    baseURL: `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_API_URL_PREFIX}`,
    timeout: 5000,
    headers: token
      ? { Authorization: `Bearer ${token}` }
      : {},
  });

  return instance;
}