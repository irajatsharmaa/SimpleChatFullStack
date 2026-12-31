import 'dotenv/config';

for (const key of ['MONGO_URI', 'ACCESS_SECRET', 'REFRESH_SECRET', 'CLIENT_ORIGIN']) {
  if (!process.env[key]) throw new Error(`Missing ${key} in .env`);
}
export const env = process.env;
export const isProd = env.NODE_ENV === 'production';
