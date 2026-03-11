import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(['INSTRUCTOR']);
    const body = await request.json();
    const { courseId, title, youtubePlaylistUrl } = body as { courseId: string; title: string; youtubePlaylistUrl: string };
    if (!courseId || !title?.trim() || !youtubePlaylistUrl?.trim()) {
      return NextResponse.json({ error: 'courseId, title, and youtubePlaylistUrl required' }, { status: 400 });
    }

    const course = await prisma.course.findFirst({
      where: { id: courseId, instructorId: session.userId },
    });
    if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 });

    const count = await prisma.lecture.count({ where: { courseId } });
    await prisma.lecture.create({
      data: {
        courseId,
        title: title.trim(),
        youtubePlaylistUrl: youtubePlaylistUrl.trim(),
        order: count,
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
