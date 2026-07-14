import { test, expect, type Page } from '@playwright/test';

const TEST_USER = {
  username: 'admin',
  password: 'admin123'
};

async function fillLoginForm(page: Page, username: string, password: string) {
  await page.fill('[data-testid="username-input"]', username);
  await page.fill('[data-testid="password-input"]', password);
}

test.describe('登录功能测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('页面正常加载，无异常', async ({ page }) => {
    await expect(page.locator('.login-title')).toHaveText('系统登录');
    await expect(page.locator('[data-testid="username-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="login-btn"]')).toBeVisible();
  });

  test('空表单提交显示错误提示', async ({ page }) => {
    await page.click('[data-testid="login-btn"]');
    await expect(page.locator('[data-testid="error-msg"]')).toHaveText('请输入用户名和密码');
  });

  test('正确用户名密码登录成功，无异常', async ({ page }) => {
    await fillLoginForm(page, TEST_USER.username, TEST_USER.password);
    await page.click('[data-testid="login-btn"]');

    // 登录成功后应跳转到首页，且无控制台异常
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.waitForURL('**/');
    expect(page.url()).not.toContain('/login');

    // 验证 token 已存储
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeTruthy();

    // 验证无 JS 异常
    expect(consoleErrors.filter((e) => !e.includes('favicon'))).toHaveLength(0);
  });

  test('错误密码登录失败，显示错误信息', async ({ page }) => {
    await fillLoginForm(page, TEST_USER.username, 'wrongpassword');
    await page.click('[data-testid="login-btn"]');

    await expect(page.locator('[data-testid="error-msg"]')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('.login-container')).toBeVisible();
  });

  test('登录按钮在请求中禁用', async ({ page }) => {
    await fillLoginForm(page, TEST_USER.username, TEST_USER.password);
    await page.click('[data-testid="login-btn"]');

    const btn = page.locator('[data-testid="login-btn"]');
    await expect(btn).toBeDisabled();
    await expect(btn).toHaveText('登录中...');
  });
});
