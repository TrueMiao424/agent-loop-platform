import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import Login from '../src/views/Login.vue';
import { login } from '../src/api/auth';
import { AuthController } from '../src/controllers/auth.controller';
import { UserService } from '../src/services/user.service';

// Mock vue-router
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn()
  })
}));

// Mock user store
vi.mock('../src/store/user', () => ({
  useUserStore: () => ({
    login: vi.fn()
  })
}));

describe('Login 功能测试', () => {
  describe('前端 Login 组件测试', () => {
    let wrapper: any;

    beforeEach(() => {
      wrapper = mount(Login);
    });

    it('应正确渲染登录表单', () => {
      expect(wrapper.find('[data-testid="login-title"]').text()).toBe('系统登录');
      expect(wrapper.find('[data-testid="username-input"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="password-input"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="login-btn"]').exists()).toBe(true);
    });

    it('用户名为空时应显示错误提示', async () => {
      await wrapper.find('[data-testid="username-input"]').setValue('');
      await wrapper.find('[data-testid="password-input"]').setValue('123456');
      await wrapper.find('[data-testid="login-btn"]').trigger('submit');

      await wrapper.vm.$nextTick();
      expect(wrapper.find('[data-testid="error-msg"]').text()).toBe('请输入用户名和密码');
    });

    it('密码为空时应显示错误提示', async () => {
      await wrapper.find('[data-testid="username-input"]').setValue('admin');
      await wrapper.find('[data-testid="password-input"]').setValue('');
      await wrapper.find('[data-testid="login-btn"]').trigger('submit');

      await wrapper.vm.$nextTick();
      expect(wrapper.find('[data-testid="error-msg"]').text()).toBe('请输入用户名和密码');
    });

    it('用户名和密码都为空时应显示错误提示', async () => {
      await wrapper.find('[data-testid="username-input"]').setValue('');
      await wrapper.find('[data-testid="password-input"]').setValue('');
      await wrapper.find('[data-testid="login-btn"]').trigger('submit');

      await wrapper.vm.$nextTick();
      expect(wrapper.find('[data-testid="error-msg"]').text()).toBe('请输入用户名和密码');
    });
  });

  describe('API login 函数测试', () => {
    it('参数为空时应拒绝请求', async () => {
      await expect(login({ username: '', password: '' }))
        .rejects
        .toThrow('用户名和密码不能为空');
    });

    it('用户名为空时应拒绝请求', async () => {
      await expect(login({ username: '', password: '123456' }))
        .rejects
        .toThrow('用户名和密码不能为空');
    });

    it('密码为空时应拒绝请求', async () => {
      await expect(login({ username: 'admin', password: '' }))
        .rejects
        .toThrow('用户名和密码不能为空');
    });
  });

  describe('AuthController 控制器测试', () => {
    it('空参数登录应返回 400', async () => {
      const mockReq = {
        body: { username: '', password: '' },
        headers: {}
      } as any;

      const mockRes = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis()
      } as any;

      const mockNext = vi.fn();

      await AuthController.login(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: '用户名和密码不能为空'
      });
    });

    it('用户不存在时应返回 401', async () => {
      const mockReq = {
        body: { username: 'nonexistent', password: '123456' },
        headers: {}
      } as any;

      const mockRes = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis()
      } as any;

      const mockNext = vi.fn();

      await AuthController.login(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: '用户名或密码错误'
      });
    });
  });

  describe('UserService 服务测试', () => {
    let userService: UserService;

    beforeEach(() => {
      userService = new UserService();
    });

    it('应能找到存在的用户', async () => {
      const user = await userService.findByUsername('admin');
      expect(user).not.toBeNull();
      expect(user?.username).toBe('admin');
    });

    it('不存在的用户应返回 null', async () => {
      const user = await userService.findByUsername('nonexistent');
      expect(user).toBeNull();
    });

    it('应能生成有效的 Token', async () => {
      const user = await userService.findByUsername('admin');
      if (user) {
        const token = await userService.generateToken(user);
        expect(token).toBeTruthy();
        expect(typeof token).toBe('string');
        expect(token.split('.')).toHaveLength(3);
      }
    });

    it('应能验证有效的 Token', async () => {
      const user = await userService.findByUsername('admin');
      if (user) {
        const token = await userService.generateToken(user);
        const decoded = await userService.verifyToken(token);
        expect(decoded.username).toBe('admin');
      }
    });

    it('使 Token 失效后应无法验证', async () => {
      const user = await userService.findByUsername('admin');
      if (user) {
        const token = await userService.generateToken(user);
        await userService.invalidateToken(token);

        await expect(userService.verifyToken(token))
          .rejects
          .toThrow('Token 已失效');
      }
    });
  });
});