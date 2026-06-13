import type { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { envConfig } from '../config/envConfig.ts';
import { User } from '../models/User.ts';
import type { IUser } from '../models/User.ts';
import type { Request } from 'express';

export interface IAuthRequest extends Request {
  user?: IUser;
}

export const protect = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, envConfig.JWT_SECRET) as { id: string };

      // Get user from token
      const user = await User.findById(decoded.id).select('-passwordHash');
      
      if (!user) {
        res.status(401).json({ message: 'Not authorized, user not found' });
        return;
      }

      req.user = user;
      next();
      return;
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
      return;
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token provided' });
    return;
  }
};
