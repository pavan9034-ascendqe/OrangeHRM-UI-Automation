import 'dotenv/config';

const bool = (v: string | undefined, def: boolean) => (v === undefined || v === '' ? def : v.toLowerCase() === 'true');

/** Typed run settings from .env (see .env.example). Nothing secret is hard-coded. */
export const env = {
  baseUrl: (process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com').replace(/\/$/, ''),
  username: process.env.ORANGEHRM_USERNAME || '',
  password: process.env.ORANGEHRM_PASSWORD || '',
  headless: bool(process.env.HEADLESS, true),
  browserChannel: process.env.BROWSER_CHANNEL || '',
};

export function requireCredentials(): { username: string; password: string } {
  if (!env.username || !env.password) {
    throw new Error('Set ORANGEHRM_USERNAME and ORANGEHRM_PASSWORD in .env (or as CI secrets). See .env.example.');
  }
  return { username: env.username, password: env.password };
}

/** Where the logged-in admin session is stored by tests/auth.setup.ts. */
export const ADMIN_STATE = '.auth/admin.json';
