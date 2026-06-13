import type { Response, NextFunction } from 'express';
import type { IAuthRequest } from './authMiddleware.ts';

export const authorize = (...roles: ('admin' | 'teacher' | 'student')[]) => {
  return (req: IAuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        message: `Forbidden: role '${req.user?.role || 'anonymous'}' is not authorized to access this resource`,
      });
      return;
    }
    next();
  };
};
