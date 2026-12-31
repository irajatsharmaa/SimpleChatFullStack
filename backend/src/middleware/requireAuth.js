import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError.js';
import Session from '../models/Session.js';
import { env } from '../config/env.js';

export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  let payload;
  try {
    payload = jwt.verify(token, env.ACCESS_SECRET);
  } catch {
    throw new ApiError(401, 'Not authenticated');
  }
  // checking the session makes logout take effect immediately
  const active = await Session.exists({ _id: payload.sid, expiresAt: { $gt: new Date() } });
  if (!active) throw new ApiError(401, 'Session ended');
  req.auth = { userId: payload.sub, sessionId: payload.sid };
  next();
}
