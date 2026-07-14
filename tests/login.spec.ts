import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createTestingPinia } from '@pinia/testing';
import Login from '../src/views/Login.vue';

// Mock vue-router
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

// Mock the api module
vi.mock('../src/api/login', () => ({
  loginApi: vi.fn().mockResolvedValue({ data: { token: 'mock-token-123' } }),
  logoutApi: vi.fn().mockResolvedValue({ data: null }),
  getUserInfoApi: vi.fn().mockResolvedValue({
    data: { id: 1, username: 'admin', role: 'admin' },
  }),
}));

describe('Login', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('渲染登录表单', () => {
    const wrapper = mount(Login, {
      global: {
        plugins: [createPinia()],
      },
    });

    expect(wrapper.find('h2').text()).toBe('系统登录');
    expect(wrapper.find('#username').exists()).toBe(true);
    expect(wrapper.find('#password').exists()).toBe(true);
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true);
  });

  it('空表单提交时显示错误提示', async () => {
    const wrapper = mount(Login, {
      global: {
        plugins: [createPinia()],
      },
    });

    await wrapper.find('form').trigger('submit');
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.error-msg').text()).toBe('请输入用户名和密码');
  });

  it('登录成功无异常', async () => {
    const wrapper = mount(Login, {
      global: {
        plugins: [createPinia()],
      },
    });

    await wrapper.find('#username').setValue('admin');
    await wrapper.find('#password').setValue('123456');
    await wrapper.find('form').trigger('submit');
    await wrapper.vm.$nextTick();

    // 登录成功不应出现错误信息
    expect(wrapper.find('.error-msg').exists()).toBe(false);
    // token 应被写入 localStorage
    expect(localStorage.getItem('token')).toBe('mock-token-123');
  });
});
