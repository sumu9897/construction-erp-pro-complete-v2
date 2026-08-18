import 'dotenv/config';
import { z } from 'zod';

const boolish=z.preprocess(v=>typeof v==='string'?['1','true','yes','on'].includes(v.toLowerCase()):v,z.boolean());
const schema = z.object({
  NODE_ENV: z.enum(['development','test','production']).default('development'),
  PORT: z.coerce.number().default(5000),
  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/construction_erp'),
  JWT_ACCESS_SECRET: z.string().min(32).default('development-access-secret-change-me-123456'),
  JWT_REFRESH_SECRET: z.string().min(32).default('development-refresh-secret-change-me-12345'),
  JWT_ACCESS_EXPIRES: z.string().default('15m'),
  JWT_REFRESH_EXPIRES: z.string().default('7d'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  CLIENT_URLS: z.string().optional(),
  ALLOW_DEV_BOOTSTRAP: boolish.default(true),
  EXPOSE_DEV_RESET_TOKEN: boolish.default(true),
  APP_URL: z.string().default('http://localhost:5173'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_SECURE: boolish.default(false),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().default('Construction ERP <no-reply@example.com>')
});
export const env = schema.parse(process.env);
export const clientOrigins=[env.CLIENT_URL,...(env.CLIENT_URLS?.split(',').map(v=>v.trim()).filter(Boolean)??[])];
