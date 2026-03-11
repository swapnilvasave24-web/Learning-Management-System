import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ questionId: string }> }
) {
  try {
    const session = await requireRole(['INSTRUCTOR']);
    const { questionId } = await params;

    const q = await prisma.quizQuestion.findUnique({
      where: { id: questionId },
      include: { quiz: { include: { course: true } } },
    });
    if (!q || q.quiz.course.instructorId !== session.userId) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 });
    }

    await prisma.quizQuestion.delete({ where: { id: questionId } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Error && (e.message === 'Unauthorized' || e.message === 'Forbidden')) {
      return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 403 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
