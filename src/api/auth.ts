import axios from 'axios';

const request = axios.create({
  baseURL: process.env.VUE_APP_BASE_API || '/api',
  timeout: 10000
});

request.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error)
);

export interface LoginParams {
  username: string;
  password: string;
}

export interface LoginResult {
  token: string;
  message?: string;
}

export function login(params: LoginParams): Promise<LoginResult> {
  return request.post('/auth/login', params);
}

export function logout(): Promise<void> {
  return request.post('/auth/logout');
}

export default request;
