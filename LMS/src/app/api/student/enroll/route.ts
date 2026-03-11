import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(['STUDENT']);
    const body = await request.json();
    const { courseId } = body as { courseId: string };
    if (!courseId) return NextResponse.json({ error: 'courseId required' }, { status: 400 });

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 });

    await prisma.enrollment.upsert({
      where: { studentId_courseId: { studentId: session.userId, courseId } },
      create: { studentId: session.userId, courseId },
      update: {},
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Error && (e.message === 'Unauthorized' || e.message === 'Forbidden')) {
      return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 403 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Enrollment failed' }, { status: 500 });
  }
}
