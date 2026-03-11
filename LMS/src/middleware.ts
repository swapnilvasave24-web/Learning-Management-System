import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'lms-jwt-secret-change-in-production-min-32-chars'
);

const studentPaths = ['/student'];
const instructorPaths = ['/instructor'];
const adminPaths = ['/admin'];

function isPublic(pathname: string) {
  return pathname === '/' || pathname.startsWith('/api/auth');
}

function isStudentPath(pathname: string) {
  return pathname.startsWith('/student');
}

function isInstructorPath(pathname: string) {
  return pathname.startsWith('/instructor');
}

function isAdminPath(pathname: string) {
  return pathname.startsWith('/admin');
}

function defaultRedirectForRole(role: string | undefined): string {
  if (role === 'ADMIN') return '/admin';
  if (role === 'INSTRUCTOR') return '/instructor';
  if (role === 'STUDENT') return '/student';
  return '/';
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublic(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get('lms_session')?.value;
  if (!token) {
    const url = new URL('/', request.url);
    return NextResponse.redirect(url);
  }

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const role = (payload as { role?: string }).role;

    if (isStudentPath(pathname) && role !== 'STUDENT') {
      return NextResponse.redirect(new URL(defaultRedirectForRole(role), request.url));
    }
    if (isInstructorPath(pathname) && role !== 'INSTRUCTOR' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL(defaultRedirectForRole(role), request.url));
    }
    if (isAdminPath(pathname) && role !== 'ADMIN') {
      return NextResponse.redirect(new URL(defaultRedirectForRole(role), request.url));
    }

    return NextResponse.next();
  } catch {
    const res = NextResponse.redirect(new URL('/', request.url));
    res.cookies.delete('lms_session');
    return res;
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|uploads).*)'],
};
