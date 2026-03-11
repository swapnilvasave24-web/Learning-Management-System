import { NextRequest, NextResponse } from 'next/server';
import * as bcrypt from 'bcryptjs';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';
import type { Role } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    await requireRole(['ADMIN']);
    const body = await request.json();
    const { name, email, password, role } = body as { name: string; email: string; password: string; role: Role };
    if (!name?.trim() || !email?.trim() || !password || !role) {
      return NextResponse.json({ error: 'Missing name, email, password, or role' }, { status: 400 });
    }
    if (role !== 'STUDENT' && role !== 'INSTRUCTOR' && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }
    const hashed = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: { name: name.trim(), email: email.trim(), password: hashed, role },
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Error && (e.message === 'Unauthorized' || e.message === 'Forbidden')) {
      return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 403 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}
