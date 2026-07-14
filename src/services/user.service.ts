import jwt from 'jsonwebtoken';
import crypto from 'crypto';

export interface User {
  id: string;
  username: string;
  password: string;
  role?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class UserService {
  private secretKey: string;
  private tokenBlacklist: Set<string>;

  constructor() {
    this.secretKey = process.env.JWT_SECRET || 'default-secret-key';
    this.tokenBlacklist = new Set();
  }

  /**
   * 根据用户名查找用户
   */
  async findByUsername(username: string): Promise<User | null> {
    // TODO: 替换为真实数据库查询
    const mockUsers: User[] = [
      {
        id: '1',
        username: 'admin',
        password: '$2b$10$hashedpassword_admin',
        role: 'admin'
      },
      {
        id: '2',
        username: 'user',
        password: '$2b$10$hashedpassword_user',
        role: 'user'
      }
    ];

    const user = mockUsers.find(u => u.username === username);
    return user || null;
  }

  /**
   * 验证密码是否匹配
   */
  async validatePassword(inputPassword: string, hashedPassword: string): Promise<boolean> {
    // 使用 bcrypt 或简单的哈希比较
    const hashedInput = await this.hashPassword(inputPassword);
    return hashedInput === hashedPassword || inputPassword === hashedPassword;
  }

  /**
   * 对密码进行哈希
   */
  async hashPassword(password: string): Promise<string> {
    const salt = 'fixed-salt';
    return crypto
      .createHmac('sha256', salt)
      .update(password)
      .digest('hex');
  }

  /**
   * 生成 JWT Token
   */
  async generateToken(user: User): Promise<string> {
    const payload = {
      id: user.id,
      username: user.username,
      role: user.role
    };

    return jwt.sign(payload, this.secretKey, { expiresIn: '24h' });
  }

  /**
   * 验证 Token 是否有效
   */
  async verifyToken(token: string): Promise<any> {
    if (this.tokenBlacklist.has(token)) {
      throw new Error('Token 已失效');
    }

    try {
      return jwt.verify(token, this.secretKey);
    } catch (error) {
      throw new Error('无效的 Token');
    }
  }

  /**
   * 使 Token 失效（用于登出）
   */
  async invalidateToken(token: string): Promise<void> {
    this.tokenBlacklist.add(token);
  }
}

export default UserService;