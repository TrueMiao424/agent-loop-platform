/**
 * Auth Controller
 * 处理用户认证相关逻辑
 */

// 内存用户存储（仅用于演示/测试）
const users = [
  { id: 1, username: 'admin', password: 'admin123' },
  { id: 2, username: 'user', password: 'user123' }
];

// 简易 token 存储
const tokens = new Map();

/**
 * 生成简易 token
 */
function generateToken(userId) {
  const token = `token_${userId}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  tokens.set(token, { userId, createdAt: Date.now() });
  return token;
}

/**
 * 登录
 * POST /api/auth/login
 */
function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码不能为空' });
    }

    const user = users.find(
      (u) => u.username === username && u.password === password
    );

    if (!user) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const token = generateToken(user.id);

    return res.status(200).json({
      message: '登录成功',
      token,
      username: user.username,
      userId: user.id
    });
  } catch (err) {
    console.error('[Login Error]', err);
    return res.status(500).json({ message: '服务器内部错误' });
  }
}

/**
 * 登出
 * POST /api/auth/logout
 */
function logout(req, res) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      tokens.delete(token);
    }
    return res.status(200).json({ message: '登出成功' });
  } catch (err) {
    console.error('[Logout Error]', err);
    return res.status(500).json({ message: '服务器内部错误' });
  }
}

/**
 * 获取用户信息
 * GET /api/auth/userinfo
 */
function getUserInfo(req, res) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: '未授权，请先登录' });
    }

    const token = authHeader.slice(7);
    const tokenData = tokens.get(token);

    if (!tokenData) {
      return res.status(401).json({ message: 'token 无效或已过期' });
    }

    const user = users.find((u) => u.id === tokenData.userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    return res.status(200).json({
      id: user.id,
      username: user.username
    });
  } catch (err) {
    console.error('[UserInfo Error]', err);
    return res.status(500).json({ message: '服务器内部错误' });
  }
}

// 导出供测试使用
module.exports = {
  login,
  logout,
  getUserInfo,
  users,
  tokens,
  generateToken
};
