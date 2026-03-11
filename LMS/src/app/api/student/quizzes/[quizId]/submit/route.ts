import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ quizId: string }> }
) {
  try {
    const session = await requireRole(['STUDENT']);
    const { quizId } = await params;
    const body = await request.json();
    const { courseId, answers } = body as { courseId: string; answers: Record<string, string> };

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: true, course: true },
    });
    if (!quiz) return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });

    const enrollment = await prisma.enrollment.findUnique({
      where: { studentId_courseId: { studentId: session.userId, courseId: quiz.courseId } },
    });
    if (!enrollment) return NextResponse.json({ error: 'Not enrolled' }, { status: 403 });

    let score = 0;
    let maxScore = 0;
    for (const q of quiz.questions) {
      maxScore += q.points;
      const selected = answers[q.id];
      if (selected === q.correctAnswer) score += q.points;
    }

    await prisma.quizAttempt.create({
      data: {
        quizId,
        studentId: session.userId,
        score,
        maxScore,
        answers: JSON.stringify(answers),
      },
    });

    return NextResponse.json({ score, maxScore });
  } catch (e) {
    if (e instanceof Error && (e.message === 'Unauthorized' || e.message === 'Forbidden')) {
      return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 403 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Submit failed' }, { status: 500 });
  }
}
