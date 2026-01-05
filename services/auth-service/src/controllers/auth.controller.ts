import { Request, Response } from 'express';
import { authService } from '../services/auth.service.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import type { RegisterInput, LoginInput, RefreshTokenInput } from '../validators/auth.validator.js';

export class AuthController {
  async register(req: Request<{}, {}, RegisterInput>, res: Response) {
    const result = await authService.register(req.body);

    res.status(201).json({
      success: true,
      data: result,
    });
  }

  async login(req: Request<{}, {}, LoginInput>, res: Response) {
    const ip = req.ip || req.socket.remoteAddress;
    const result = await authService.login(req.body, ip);

    res.status(200).json({
      success: true,
      data: result,
    });
  }

  async refreshToken(req: Request<{}, {}, RefreshTokenInput>, res: Response) {
    const result = await authService.refreshToken(req.body.refreshToken);

    res.status(200).json({
      success: true,
      data: result,
    });
  }

  async logout(req: AuthRequest, res: Response) {
    const userId = req.user!.userId;
    const refreshToken = req.body.refreshToken;

    await authService.logout(userId, refreshToken);

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  }

  async me(req: AuthRequest, res: Response) {
    const user = await authService.getUserById(req.user!.userId);

    res.status(200).json({
      success: true,
      data: { user },
    });
  }

  async verify(req: AuthRequest, res: Response) {
    const user = await authService.validateToken(req.user!.userId, req.headers.authorization!.substring(7));

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
      });
    }

    res.status(200).json({
      success: true,
      data: { user },
    });
  }
}

export const authController = new AuthController();
