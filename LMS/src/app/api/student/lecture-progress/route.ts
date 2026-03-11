import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(['STUDENT']);
    const body = await request.json();
    const { courseId, lectureId, completed } = body as { courseId: string; lectureId: string; completed: boolean };
    if (!lectureId) return NextResponse.json({ error: 'lectureId required' }, { status: 400 });

    const lecture = await prisma.lecture.findFirst({
      where: { id: lectureId, courseId: courseId || undefined },
    });
    if (!lecture) return NextResponse.json({ error: 'Lecture not found' }, { status: 404 });

    const enrollment = await prisma.enrollment.findUnique({
      where: { studentId_courseId: { studentId: session.userId, courseId: lecture.courseId } },
    });
    if (!enrollment) return NextResponse.json({ error: 'Not enrolled' }, { status: 403 });

    await prisma.lectureProgress.upsert({
      where: { studentId_lectureId: { studentId: session.userId, lectureId } },
      create: {
        studentId: session.userId,
        lectureId,
        completed: !!completed,
        completedAt: completed ? new Date() : null,
      },
      update: {
        completed: !!completed,
        completedAt: completed ? new Date() : null,
      },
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
