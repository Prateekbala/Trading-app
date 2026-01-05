import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { rateLimiter } from '../middleware/rateLimiter.middleware.js';
import { registerSchema, loginSchema, refreshTokenSchema } from '../validators/auth.validator.js';

const router = Router();

router.post(
  '/register',
  rateLimiter(5, 300),
  validate(registerSchema),
  authController.register.bind(authController)
);

router.post(
  '/login',
  rateLimiter(10, 300),
  validate(loginSchema),
  authController.login.bind(authController)
);

router.post(
  '/refresh',
  rateLimiter(10, 60),
  validate(refreshTokenSchema),
  authController.refreshToken.bind(authController)
);

router.post(
  '/logout',
  authenticate,
  authController.logout.bind(authController)
);

router.get(
  '/me',
  authenticate,
  authController.me.bind(authController)
);

router.get(
  '/verify',
  authenticate,
  authController.verify.bind(authController)
);

export default router;
