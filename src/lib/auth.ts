import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { config } from '../config';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, config.bcryptRounds);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateAccessToken(userId: string, roles: string[]): string {
  return jwt.sign({ userId, roles }, config.jwtSecret, {
    expiresIn: config.accessTokenExpiry,
  });
}

export function generateRefreshToken(): string {
  return jwt.sign({}, config.jwtSecret, {
    expiresIn: config.refreshTokenExpiry,
  });
}

export function verifyToken(token: string): any {
  return jwt.verify(token, config.jwtSecret);
}