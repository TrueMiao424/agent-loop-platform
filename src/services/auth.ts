import { post, get, ApiResponse } from '../utils/request';

export interface LoginParams {
  username: string;
  password: string;
}

export interface LoginResult {
  token: string;
}

export interface UserInfo {
  id: number;
  username: string;
  nickname: string;
  avatar: string;
  roles: string[];
}

export function loginApi(params: LoginParams): Promise<ApiResponse<LoginResult>> {
  return post<ApiResponse<LoginResult>>('/auth/login', params);
}

export function logoutApi(): Promise<ApiResponse<null>> {
  return post<ApiResponse<null>>('/auth/logout');
}

export function getUserInfoApi(): Promise<ApiResponse<UserInfo>> {
  return get<ApiResponse<UserInfo>>('/auth/userinfo');
}
