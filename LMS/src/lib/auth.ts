import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export type Role = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'lms-jwt-secret-change-in-production-min-32-chars'
);

const COOKIE_NAME = 'lms_session';
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 60 * 60 * 24 * 7, // 7 days
};

export type SessionPayload = {
  userId: string;
  email: string;
  role: Role;
  name: string;
  exp: number;
};

export async function createSession(userId: string, email: string, role: Role, name: string): Promise<string> {
  const token = await new SignJWT({ userId, email, role, name })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .setIssuedAt()
    .sign(JWT_SECRET);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, COOKIE_OPTIONS);
  return token;
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function requireAuth(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');
  return session;
}

export async function requireRole(allowedRoles: Role[]): Promise<SessionPayload> {
  const session = await requireAuth();
  if (!allowedRoles.includes(session.role)) throw new Error('Forbidden');
  return session;
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  const { prisma } = await import('./db');
  return prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, name: true, role: true },
  });
}
