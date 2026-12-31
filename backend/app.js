import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { ZodError } from 'zod';
import { env } from './src/config/env.js';
import { ApiError } from './src/utils/ApiError.js';
import auth from './src/routes/auth.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use('/api/auth', auth);

// turn every error into an ApiError so all responses have one shape
app.use((err, req, res, next) => {
  let error = err;
  if (!(error instanceof ApiError)) {
    if (err instanceof ZodError) error = new ApiError(400, 'Invalid input', err.issues);
    else if (err.code === 11000) error = new ApiError(409, 'Username, phone or email already in use');
    else if (err.status < 500) error = new ApiError(err.status, 'Bad request');
    else {
      console.error(err);
      error = new ApiError(500);
    }
  }
  const { statusCode, success, message, errors, data } = error;
  res.status(statusCode).json({ statusCode, success, message, errors, data });
});

export default app;
