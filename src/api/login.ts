import axios from 'axios';

export interface LoginParams {
  username: string;
  password: string;
}

export interface UserInfo {
  id: number;
  username: string;
  role: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  code?: number;
}

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function loginApi(
  params: LoginParams
): Promise<ApiResponse<{ token: string }>> {
  const res = await api.post<ApiResponse<{ token: string }>>('/auth/login', params);
  return res.data;
}

export async function logoutApi(): Promise<ApiResponse<null>> {
  const res = await api.post<ApiResponse<null>>('/auth/logout');
  return res.data;
}

export async function getUserInfoApi(): Promise<ApiResponse<UserInfo>> {
  const res = await api.get<ApiResponse<UserInfo>>('/auth/userinfo');
  return res.data;
}

export default api;
