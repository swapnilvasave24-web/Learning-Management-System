import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(['INSTRUCTOR']);
    const body = await request.json();
    const { alertId } = body as { alertId: string };
    if (!alertId) return NextResponse.json({ error: 'alertId required' }, { status: 400 });

    const alert = await prisma.riskAlert.findFirst({
      where: { id: alertId, instructorId: session.userId },
    });
    if (!alert) return NextResponse.json({ error: 'Alert not found' }, { status: 404 });

    await prisma.riskAlert.update({
      where: { id: alertId },
      data: { read: true },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Error && (e.message === 'Unauthorized' || e.message === 'Forbidden')) {
      return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 403 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
