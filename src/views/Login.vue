<template>
  <div class="login-container">
    <div class="login-card">
      <h2 class="login-title" data-testid="login-title">系统登录</h2>
      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-item">
          <label for="username">用户名</label>
          <input
            id="username"
            v-model="form.username"
            type="text"
            placeholder="请输入用户名"
            autocomplete="username"
            data-testid="username-input"
          />
        </div>
        <div class="form-item">
          <label for="password">密码</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            autocomplete="current-password"
            data-testid="password-input"
          />
        </div>
        <p v-if="errorMsg" class="error-msg" data-testid="error-msg">{{ errorMsg }}</p>
        <button type="submit" :disabled="loading" data-testid="login-btn">
          {{ loading ? '登录中...' : '登 录' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../store/user';

const router = useRouter();
const userStore = useUserStore();

const form = reactive({
  username: '',
  password: '',
});

const loading = ref(false);
const errorMsg = ref('');

async function handleLogin() {
  errorMsg.value = '';

  if (!form.username || !form.password) {
    errorMsg.value = '请输入用户名和密码';
    return;
  }

  loading.value = true;
  try {
    await userStore.login({ username: form.username, password: form.password });
    router.push('/');
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message || err?.message || '登录失败，请重试';
  } finally {
    loading.value = false;
  }
}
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
  width: 360px;
  padding: 32px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}
.login-title {
  text-align: center;
  margin-bottom: 24px;
  color: #333;
}
.login-form .form-item {
  margin-bottom: 16px;
}
.login-form label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  color: #555;
}
.login-form input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}
.login-form input:focus {
  outline: none;
  border-color: #1890ff;
}
.error-msg {
  color: #ff4d4f;
  font-size: 13px;
  margin-bottom: 12px;
}
.login-form button {
  width: 100%;
  padding: 10px;
  background: #1890ff;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 15px;
  cursor: pointer;
}
.login-form button:disabled {
  background: #91caff;
  cursor: not-allowed;
}
.login-form button:hover:not(:disabled) {
  background: #40a9ff;
}
</style>