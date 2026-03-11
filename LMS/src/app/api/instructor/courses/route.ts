import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(['INSTRUCTOR']);
    const body = await request.json();
    const { title, description } = body as { title: string; description?: string };
    if (!title?.trim()) return NextResponse.json({ error: 'Title required' }, { status: 400 });

    const course = await prisma.course.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        instructorId: session.userId,
      },
    });

    return NextResponse.json({ course: { id: course.id, title: course.title } });
  } catch (e) {
    if (e instanceof Error && (e.message === 'Unauthorized' || e.message === 'Forbidden')) {
      return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 403 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Failed to create course' }, { status: 500 });
  }
}
