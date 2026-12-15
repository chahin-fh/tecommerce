import crypto from 'crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'tecommerce_admin';
export const ADMIN_SESSION_TTL_SECONDS = 12 * 60 * 60;

function getDashboardPassword(): string {
  return process.env.ADMIN_DASHBOARD_PASSWORD ?? '';
}

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    `${getDashboardPassword()}::tecommerce-admin-session`
  );
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
}

export function isAdminConfigured(): boolean {
  return getDashboardPassword().length > 0;
}

export function verifyAdminPassword(password: string): boolean {
  const expected = getDashboardPassword();
  if (!expected) return false;
  const given = crypto.createHash('sha256').update(password).digest();
  const wanted = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(given, wanted);
}

export function createAdminSessionToken(): string {
  const expires = Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000;
  const payload = `admin.${expires}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [role, expiresRaw, signature] = parts;
  if (role !== 'admin') return false;
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;
  const expected = sign(`${role}.${expiresRaw}`);
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  return given.length === wanted.length && crypto.timingSafeEqual(given, wanted);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifyAdminSessionToken(store.get(ADMIN_COOKIE_NAME)?.value);
}
