import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';

const userService = new UserService();

export class AuthController {
  /**
   * 处理用户登录请求
   * POST /auth/login
   */
  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        res.status(400).json({ message: '用户名和密码不能为空' });
        return;
      }

      const user = await userService.findByUsername(username);

      if (!user) {
        res.status(401).json({ message: '用户名或密码错误' });
        return;
      }

      const isPasswordValid = await userService.validatePassword(password, user.password);

      if (!isPasswordValid) {
        res.status(401).json({ message: '用户名或密码错误' });
        return;
      }

      const token = await userService.generateToken(user);

      res.status(200).json({
        token,
        message: '登录成功'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 处理用户登出请求
   * POST /auth/logout
   */
  static async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');

      if (token) {
        await userService.invalidateToken(token);
      }

      res.status(200).json({ message: '登出成功' });
    } catch (error) {
      next(error);
    }
  }
}

export default AuthController;