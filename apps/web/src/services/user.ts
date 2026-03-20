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

/**
 * Update current user's profile.
 */
export const updateProfile = async (data: {
  nickName?: string;
  email?: string;
  phonenumber?: string;
  sex?: string;
  avatar?: string;
}) => {
  return await request.put('/system/user/profile', data);
};

/**
 * Upload user avatar.
 */
export const uploadAvatar = async (file: File) => {
  const formData = new FormData();
  formData.append('avatarfile', file);
  return await request.post('/system/user/profile/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

/**
 * Update user password.
 */
export const updatePassword = async (data: { oldPassword: string; newPassword: string }) => {
  return await request.put('/system/user/profile/updatePwd', data);
};
