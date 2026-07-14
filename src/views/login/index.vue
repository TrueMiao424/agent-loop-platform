<template>
  <div class="login-container">
    <div class="login-card">
      <h2 class="login-title">系统登录</h2>
      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="username">用户名</label>
          <input
            id="username"
            v-model="loginForm.username"
            type="text"
            placeholder="请输入用户名"
            autocomplete="username"
            required
            data-testid="username-input"
          />
        </div>
        <div class="form-group">
          <label for="password">密码</label>
          <input
            id="password"
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            autocomplete="current-password"
            required
            data-testid="password-input"
          />
        </div>
        <p v-if="errorMsg" class="error-msg" data-testid="error-msg">{{ errorMsg }}</p>
        <button type="submit" class="login-btn" :disabled="loading" data-testid="login-btn">
          {{ loading ? '登录中...' : '登 录' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script>
import { login } from '@/api/auth';

export default {
  name: 'LoginView',
  data() {
    return {
      loginForm: {
        username: '',
        password: ''
      },
      loading: false,
      errorMsg: ''
    };
  },
  methods: {
    async handleLogin() {
      this.errorMsg = '';

      if (!this.loginForm.username || !this.loginForm.password) {
        this.errorMsg = '请输入用户名和密码';
        return;
      }

      this.loading = true;

      try {
        const res = await login({
          username: this.loginForm.username,
          password: this.loginForm.password
        });

        if (res && res.token) {
          localStorage.setItem('token', res.token);
          localStorage.setItem('username', this.loginForm.username);
          this.$router.push({ path: '/' });
        } else {
          this.errorMsg = (res && res.message) || '登录失败';
        }
      } catch (err) {
        const data = err.response && err.response.data;
        this.errorMsg = (data && data.message) || '登录异常，请稍后重试';
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #f0f2f5;
}

.login-card {
  width: 400px;
  padding: 40px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.login-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
  font-size: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  color: #555;
  font-size: 14px;
}

.form-group input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #409eff;
}

.error-msg {
  color: #f56c6c;
  font-size: 13px;
  margin-bottom: 12px;
}

.login-btn {
  width: 100%;
  padding: 12px;
  background: #409eff;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: background 0.2s;
}

.login-btn:hover {
  background: #66b1ff;
}

.login-btn:disabled {
  background: #a0cfff;
  cursor: not-allowed;
}
</style>