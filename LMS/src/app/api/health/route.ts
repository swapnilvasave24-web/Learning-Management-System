import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  let db = false;
  try {
    const { prisma } = await import('@/lib/db');
    await prisma.user.count();
    db = true;
  } catch {
    // Prisma not generated or DB not pushed
  }
  return NextResponse.json({ ok: true, db });
}
