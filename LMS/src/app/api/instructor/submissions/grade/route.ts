import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(['INSTRUCTOR']);
    const body = await request.json();
    const { submissionId, score, feedback } = body as { submissionId: string; score: number; feedback?: string };

    const sub = await prisma.assignmentSubmission.findUnique({
      where: { id: submissionId },
      include: { assignment: { include: { course: true } } },
    });
    if (!sub) return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    if (sub.assignment.course.instructorId !== session.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.assignmentSubmission.update({
      where: { id: submissionId },
      data: { score: Number(score), feedback: feedback ?? null },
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
