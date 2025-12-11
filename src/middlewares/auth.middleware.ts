import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET_KEY } from "../config/env";
import { ApiError } from "../utils/api-error";

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

export const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    if (!token) {
      throw new ApiError("Access token is required", 401);
    }

    if (!JWT_SECRET_KEY) {
      throw new ApiError("JWT secret is not configured", 500);
    }

    const decoded = jwt.verify(token, JWT_SECRET_KEY) as {
      id: number;
      email: string;
      role: string;
    };

    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new ApiError("Invalid token", 401));
    } else if (error instanceof jwt.TokenExpiredError) {
      next(new ApiError("Token has expired", 401));
    } else {
      next(error);
    }
  }
};

export const authorizeRole = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError("Unauthorized", 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError("You do not have permission to access this resource", 403)
      );
    }

    next();
  };
};
