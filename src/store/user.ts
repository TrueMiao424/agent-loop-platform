import { create } from 'zustand';
import { loginApi, logoutApi, getUserInfoApi, LoginParams, UserInfo } from '../services/auth';

export interface UserState {
  token: string;
  userInfo: UserInfo | null;
  loading: boolean;
  setToken: (token: string) => void;
  setUserInfo: (userInfo: UserInfo) => void;
  login: (params: LoginParams) => Promise<void>;
  logout: () => Promise<void>;
  fetchUserInfo: () => Promise<void>;
  resetState: () => void;
}

const initialState = {
  token: localStorage.getItem('token') || '',
  userInfo: (() => {
    try {
      const cached = localStorage.getItem('userInfo');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  })(),
  loading: false,
};

export const useUserStore = create<UserState>((set, get) => ({
  ...initialState,

  setToken: (token: string) => {
    localStorage.setItem('token', token);
    set({ token });
  },

  setUserInfo: (userInfo: UserInfo) => {
    localStorage.setItem('userInfo', JSON.stringify(userInfo));
    set({ userInfo });
  },

  login: async (params: LoginParams) => {
    set({ loading: true });
    try {
      const res = await loginApi(params);
      const { token } = res.data;
      get().setToken(token);
      await get().fetchUserInfo();
    } finally {
      set({ loading: false });
    }
  },

  logout: async () => {
    try {
      await logoutApi();
    } finally {
      get().resetState();
      window.location.href = '/login';
    }
  },

  fetchUserInfo: async () => {
    set({ loading: true });
    try {
      const res = await getUserInfoApi();
      get().setUserInfo(res.data);
    } finally {
      set({ loading: false });
    }
  },

  resetState: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    set({ token: '', userInfo: null, loading: false });
  },
}));
