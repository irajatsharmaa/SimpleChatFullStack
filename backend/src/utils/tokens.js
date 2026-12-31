import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env, isProd } from '../config/env.js';

export const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

export const lifetime = (remember) => (remember ? 30 : 1) * 24 * 60 * 60 * 1000;

export const signAccess = (userId, sid) =>
  jwt.sign({ sub: String(userId), sid: String(sid) }, env.ACCESS_SECRET, { expiresIn: '15m' });

export const signRefresh = (sid, ms) =>
  jwt.sign({ sid: String(sid), jti: crypto.randomUUID() }, env.REFRESH_SECRET, { expiresIn: ms / 1000 });

export const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: 'strict',
  path: '/api/auth',
};

// Web gets an httpOnly cookie; mobile apps get the token in the body
export function sendTokens(res, { asCookie, refreshToken, accessToken, remember }) {
  if (!asCookie) return res.json({ accessToken, refreshToken });
  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions,
    ...(remember && { maxAge: lifetime(true) }),
  });
  res.json({ accessToken });
}
