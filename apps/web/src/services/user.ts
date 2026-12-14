import type {
  CurrentUserRes,
  LoginPayload,
  UpdateProfilePayload,
  UpdatePwdPayload,
} from '@/types/api';
import { request } from '@/utils/request';
import { serverRequest } from '@/utils/server-request';

/**
 * Authenticate the user and receive the issued access token.
 */
export const login = async (data: LoginPayload) => {
  return await request.post('/login', data);
};

/**
 * Retrieve details of the currently authenticated user.
 */
export const currentUser = async (): Promise<CurrentUserRes> => {
  const req = await serverRequest();
  return await req.get('/getInfo');
};

/**
 * Register a new user account with basic credentials.
 */
export const register = async (data: { username: string; password: string }): Promise<void> => {
  return await request.post('/user/register', data);
};

/**
 * Revoke the current session token on the backend.
 */
export const logout = async () => {
  return await request.post('/user/logout');
};

/**
 * Update the current user's profile from the personal center.
 * Mirrors `PUT /system/user/profile` (`UpdateProfileDto` on the server).
 */
export const updateProfile = async (data: UpdateProfilePayload) => {
  return await request.put('/system/user/profile', data);
};

/**
 * Upload a new avatar for the current user.
 * Mirrors `POST /system/user/profile/avatar`; the server reads the `avatarfile` field and
 * responds with `{ code, data: { imgUrl } }`.
 * @param file Image file picked by the user.
 */
export const uploadAvatar = async (file: File) => {
  const formData = new FormData();
  formData.append('avatarfile', file);
  return await request.post('/system/user/profile/avatar', formData);
};

/**
 * Change the current user's password from the personal center.
 * Mirrors `PUT /system/user/profile/updatePwd` (`UpdatePwdDto` on the server).
 */
export const updatePassword = async (data: UpdatePwdPayload) => {
  return await request.put('/system/user/profile/updatePwd', data);
};
