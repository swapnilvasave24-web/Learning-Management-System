import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(['INSTRUCTOR']);
    const body = await request.json();
    const { quizId, question, optionA, optionB, optionC, optionD, correctAnswer, points } = body as {
      quizId: string;
      question: string;
      optionA: string;
      optionB: string;
      optionC?: string;
      optionD?: string;
      correctAnswer: string;
      points?: number;
    };
    if (!quizId || !question?.trim() || !optionA?.trim() || !optionB?.trim()) {
      return NextResponse.json({ error: 'quizId, question, optionA, optionB required' }, { status: 400 });
    }
    const correct = ['A', 'B', 'C', 'D'].includes(correctAnswer) ? correctAnswer : 'A';

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { course: true },
    });
    if (!quiz || quiz.course.instructorId !== session.userId) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    const q = await prisma.quizQuestion.create({
      data: {
        quizId,
        question: question.trim(),
        optionA: optionA.trim(),
        optionB: optionB.trim(),
        optionC: optionC?.trim() || null,
        optionD: optionD?.trim() || null,
        correctAnswer: correct,
        points: points ?? 1,
      },
    });

    return NextResponse.json({ question: q });
  } catch (e) {
    if (e instanceof Error && (e.message === 'Unauthorized' || e.message === 'Forbidden')) {
      return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 403 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
