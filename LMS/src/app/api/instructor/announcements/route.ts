import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(['INSTRUCTOR']);
    const body = await request.json();
    const { courseId, title, content } = body as { courseId: string; title: string; content: string };
    if (!courseId || !title?.trim() || !content?.trim()) {
      return NextResponse.json({ error: 'courseId, title, and content required' }, { status: 400 });
    }

    const course = await prisma.course.findFirst({
      where: { id: courseId, instructorId: session.userId },
    });
    if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 });

    await prisma.announcement.create({
      data: { courseId, title: title.trim(), content: content.trim() },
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
