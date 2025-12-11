import dotenv from "dotenv";

dotenv.config();

export const PORT = process.env.PORT || 8000;
export const NODE_ENV = process.env.NODE_ENV || "development";
export const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY || "";
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "2h";
export const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";
export const DATABASE_URL = process.env.DATABASE_URL || "";
export const DIRECT_URL = process.env.DIRECT_URL || "";
