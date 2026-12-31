import crypto from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import User from '../models/User.js';
import Session from '../models/Session.js';
import { env, isProd } from '../config/env.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { sha256, lifetime, signAccess, signRefresh, sendTokens, cookieOptions } from '../utils/tokens.js';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });
const dummyHash = bcrypt.hashSync('dummy-password', 12);

const phone = z.string().transform((v) => v.replace(/\s/g, '')).pipe(z.string().regex(/^\+?\d{10,15}$/));
const email = z.string().trim().toLowerCase().email();
const password = z.string().min(8).max(72);
const username = z.string().trim().toLowerCase().min(3).max(30);
const identity = z.object({ email: email.optional(), phone: phone.optional() });

const schemas = {
  register: z.object({ username, phone, password, email: email.optional() }),
  login: z.object({
    username,
    password: z.string().min(1).max(72),
    deviceType: z.enum(['web', 'android', 'ios']),
    deviceName: z.string().max(100).optional(),
    remember: z.boolean().default(true),
  }),
  forgot: identity.refine((v) => v.email || v.phone, 'Email or phone is required'),
  reset: identity.extend({ code: z.string().length(6), password })
    .refine((v) => v.email || v.phone, 'Email or phone is required'),
};

// match on one identifier only: email first, else phone
const byIdentity = ({ email, phone }) => (email ? { email } : { phone });

router.post('/register', limiter, async (req, res) => {
  const { password, ...data } = schemas.register.parse(req.body);
  await User.create({ ...data, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json({ message: 'Account created' });
});

router.post('/login', limiter, async (req, res) => {
  const body = schemas.login.parse(req.body);
  const user = await User.findOne({ username: body.username });
  const ok = await bcrypt.compare(body.password, user?.passwordHash ?? dummyHash);
  if (!user || !ok) throw new ApiError(401, 'Invalid username or password');

  const ms = lifetime(body.remember);
  const session = new Session({
    user: user._id,
    deviceType: body.deviceType,
    deviceName: body.deviceName,
    userAgent: req.get('user-agent'),
    ip: req.ip,
    remember: body.remember,
    expiresAt: new Date(Date.now() + ms),
  });
  const refreshToken = signRefresh(session.id, ms);
  session.tokenHash = sha256(refreshToken);
  await session.save();

  sendTokens(res, {
    asCookie: body.deviceType === 'web',
    refreshToken,
    accessToken: signAccess(user._id, session.id),
    remember: body.remember,
  });
});

router.post('/refresh', async (req, res) => {
  const fromCookie = req.cookies.refreshToken;
  const token = fromCookie || req.body?.refreshToken;
  const fail = () => new ApiError(401, 'Please log in again');

  let payload;
  try {
    payload = jwt.verify(token, env.REFRESH_SECRET);
  } catch {
    throw fail();
  }
  const session = await Session.findById(payload.sid);
  if (!session) throw fail();

  const ms = lifetime(session.remember);
  const refreshToken = signRefresh(session.id, ms);
  // atomic rotation: succeeds only if this is still the latest token
  const rotated = await Session.findOneAndUpdate(
    { _id: session._id, tokenHash: sha256(token) },
    { tokenHash: sha256(refreshToken), expiresAt: new Date(Date.now() + ms) },
  );
  if (!rotated) {
    await session.deleteOne(); // old token reused: end the session
    throw fail();
  }
  sendTokens(res, {
    asCookie: Boolean(fromCookie),
    refreshToken,
    accessToken: signAccess(session.user, session.id),
    remember: session.remember,
  });
});

router.post('/logout', requireAuth, async (req, res) => {
  await Session.deleteOne({ _id: req.auth.sessionId });
  res.clearCookie('refreshToken', cookieOptions).status(204).end();
});

router.post('/logout-all', requireAuth, async (req, res) => {
  await Session.deleteMany({ user: req.auth.userId });
  res.clearCookie('refreshToken', cookieOptions).status(204).end();
});

router.get('/me', requireAuth, async (req, res) => {
  res.json(await User.findById(req.auth.userId, 'username email phone'));
});

router.get('/sessions', requireAuth, async (req, res) => {
  res.json(await Session.find({ user: req.auth.userId }, 'deviceType deviceName ip createdAt updatedAt'));
});

router.post('/forgot-password', limiter, async (req, res) => {
  const body = schemas.forgot.parse(req.body);
  const code = String(crypto.randomInt(100000, 1000000));
  const user = await User.findOneAndUpdate(byIdentity(body), {
    reset: { codeHash: sha256(code), expiresAt: new Date(Date.now() + 10 * 60 * 1000), attempts: 0 },
  });
  // TODO: send the code with an email or SMS provider
  if (user && !isProd) console.log('Reset code:', code);
  res.json({ message: 'If an account matches, a reset code has been sent' });
});

router.post('/reset-password', limiter, async (req, res) => {
  const body = schemas.reset.parse(req.body);
  // count the attempt before checking the code (max 5)
  const user = await User.findOneAndUpdate(
    { ...byIdentity(body), 'reset.expiresAt': { $gt: new Date() }, 'reset.attempts': { $lt: 5 } },
    { $inc: { 'reset.attempts': 1 } },
    { new: true },
  );
  if (!user || user.reset.codeHash !== sha256(body.code)) {
    throw new ApiError(400, 'Invalid or expired code');
  }
  user.passwordHash = await bcrypt.hash(body.password, 12);
  user.reset = undefined;
  await user.save();
  await Session.deleteMany({ user: user._id });
  res.json({ message: 'Password updated' });
});

export default router;
