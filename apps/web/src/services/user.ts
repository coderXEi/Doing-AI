import type { CurrentUserRes, LoginPayload } from "@/types/api";
import { request } from "@/utils/request";
import { serverRequest } from "@/utils/serverRequest";


/**
 * Authenticate the user and receive the issued access token.
 */
export const login = async (data: LoginPayload) => {
  return await request.post("/login", data);
};

/**
 * Retrieve details of the currently authenticated user.
 */
export const currentUser = async (): Promise<CurrentUserRes> => {
  const req = await serverRequest();
  return await req.get("/getInfo");
};

/**
 * Register a new user account with basic credentials.
 */
export const register = async (data: {
  username: string;
  password: string;
}): Promise<void> => {
  return await request.post("/user/register", data);
};

/**
 * Revoke the current session token on the backend.
 */
export const logout = async () => {
  return await request.post("/user/logout");
};
