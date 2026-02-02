import { request } from '@/utils/request';
import { serverRequest } from '@/utils/server-request';

/**
 * Authenticate the user and receive the issued access token.
 */
export const login = async (data: User.main.login.Request): Promise<User.main.login.Response> => {
  return await request.post('/login', data);
};

/**
 * Retrieve details of the currently authenticated user.
 */
export const currentUser = async (): Promise<User.main.getInfo.Response> => {
  const req = await serverRequest();
  return await req.get('/getInfo');
};

/**
 * Revoke the current session token on the backend.
 */
export const logout = async () => {
  return await request.post('/user/logout');
};
