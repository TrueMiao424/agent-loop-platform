/**
 * Login Tests
 * 验收标准：登录无异常
 */

const express = require('express');
const authRoutes = require('../server/routes/auth');
const { users, tokens } = require('../server/controllers/authController');

// 简易 HTTP 测试工具（无额外依赖）
const http = require('http');

let server;
let baseUrl;

function request(method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(data)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data
          });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

// 简易测试框架
let passCount = 0;
let failCount = 0;
const results = [];

function assert(condition, message) {
  if (condition) {
    passCount++;
    results.push(`  ✓ ${message}`);
  } else {
    failCount++;
    results.push(`  ✗ ${message}`);
  }
}

function describe(name, fn) {
  console.log(`\n${name}`);
  fn();
}

async function test(name, fn) {
  try {
    await fn();
  } catch (err) {
    failCount++;
    results.push(`  ✗ ${name} - Error: ${err.message}`);
  }
}

async function runTests() {
  // 启动测试服务器
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://[redacted-ip]:${port}`;
      resolve();
    });
  });

  console.log(`Test server running on ${baseUrl}`);

  try {
    // ===== 测试：正常登录 =====
    await test('正常登录 - admin 用户', async () => {
      const res = await request('POST', '/api/auth/login', {
        username: 'admin',
        password: 'admin123'
      });
      assert(res.status === 200, `状态码应为 200，实际: ${res.status}`);
      assert(res.data.token !== undefined, '应返回 token');
      assert(res.data.message === '登录成功', `消息应为"登录成功"，实际: "${res.data.message}"`);
      assert(res.data.username === 'admin', `用户名应为 admin，实际: ${res.data.username}`);
    });

    await test('正常登录 - user 用户', async () => {
      const res = await request('POST', '/api/auth/login', {
        username: 'user',
        password: 'user123'
      });
      assert(res.status === 200, `状态码应为 200，实际: ${res.status}`);
      assert(res.data.token !== undefined, '应返回 token');
      assert(res.data.username === 'user', `用户名应为 user，实际: ${res.data.username}`);
    });

    // ===== 测试：登录异常场景 =====
    await test('登录失败 - 缺少用户名', async () => {
      const res = await request('POST', '/api/auth/login', {
        password: 'admin123'
      });
      assert(res.status === 400, `状态码应为 400，实际: ${res.status}`);
      assert(res.data.message !== undefined, '应返回错误消息');
    });

    await test('登录失败 - 缺少密码', async () => {
      const res = await request('POST', '/api/auth/login', {
        username: 'admin'
      });
      assert(res.status === 400, `状态码应为 400，实际: ${res.status}`);
    });

    await test('登录失败 - 密码错误', async () => {
      const res = await request('POST', '/api/auth/login', {
        username: 'admin',
        password: 'wrongpassword'
      });
      assert(res.status === 401, `状态码应为 401，实际: ${res.status}`);
      assert(res.data.message === '用户名或密码错误', `消息应包含错误提示，实际: "${res.data.message}"`);
    });

    await test('登录失败 - 用户不存在', async () => {
      const res = await request('POST', '/api/auth/login', {
        username: 'nonexistent',
        password: 'whatever'
      });
      assert(res.status === 401, `状态码应为 401，实际: ${res.status}`);
    });

    await test('登录失败 - 空请求体', async () => {
      const res = await request('POST', '/api/auth/login', {});
      assert(res.status === 400, `状态码应为 400，实际: ${res.status}`);
    });

    // ===== 测试：登录后获取用户信息 =====
    await test('登录后获取用户信息', async () => {
      const loginRes = await request('POST', '/api/auth/login', {
        username: 'admin',
        password: 'admin123'
      });
      assert(loginRes.status === 200, '登录应成功');

      const token = loginRes.data.token;
      const infoRes = await request(
        'GET',
        '/api/auth/userinfo',
        null,
        { Authorization: `Bearer ${token}` }
      );
      assert(infoRes.status === 200, `获取用户信息状态码应为 200，实际: ${infoRes.status}`);
      assert(infoRes.data.username === 'admin', `用户名应为 admin，实际: ${infoRes.data.username}`);
    });

    // ===== 测试：未授权访问 =====
    await test('未授权访问 - 无 token', async () => {
      const res = await request('GET', '/api/auth/userinfo');
      assert(res.status === 401, `状态码应为 401，实际: ${res.status}`);
    });

    await test('未授权访问 - 无效 token', async () => {
      const res = await request(
        'GET',
        '/api/auth/userinfo',
        null,
        { Authorization: 'Bearer invalid_token_123' }
      );
      assert(res.status === 401, `状态码应为 401，实际: ${res.status}`);
    });

    // ===== 测试：登出 =====
    await test('登出功能', async () => {
      const loginRes = await request('POST', '/api/auth/login', {
        username: 'admin',
        password: 'admin123'
      });
      const token = loginRes.data.token;

      const logoutRes = await request(
        'POST',
        '/api/auth/logout',
        null,
        { Authorization: `Bearer ${token}` }
      );
      assert(logoutRes.status === 200, `登出状态码应为 200，实际: ${logoutRes.status}`);

      // 登出后 token 应失效
      const infoRes = await request(
        'GET',
        '/api/auth/userinfo',
        null,
        { Authorization: `Bearer ${token}` }
      );
      assert(infoRes.status === 401, `登出后 token 应失效，状态码应为 401，实际: ${infoRes.status}`);
    });

  } finally {
    // 关闭服务器
    server.close();
  }

  // 输出结果
  results.forEach((r) => console.log(r));
  console.log(`\n测试结果: ${passCount} 通过, ${failCount} 失败, 共 ${passCount + failCount} 项`);

  if (failCount > 0) {
    process.exit(1);
  } else {
    console.log('\n✓ 所有测试通过 - 验收标准：登录无异常 ✓');
    process.exit(0);
  }
}

runTests().catch((err) => {
  console.error('测试运行异常:', err);
  process.exit(1);
});
