import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { QuizQuestionsEditor } from '@/components/instructor/QuizQuestionsEditor';

export default async function InstructorQuizPage({
  params,
}: {
  params: Promise<{ id: string; quizId: string }>;
}) {
  const { id: courseId, quizId } = await params;
  const session = await getSession();
  if (!session || (session.role !== 'INSTRUCTOR' && session.role !== 'ADMIN')) return null;

  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, courseId },
    include: {
      course: true,
      questions: true,
    },
  });

  const canAccess = session.role === 'ADMIN' || quiz?.course.instructorId === session.userId;
  if (!quiz || !canAccess) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href={`/instructor/courses/${courseId}?tab=quizzes`} className="text-sm text-primary-600 hover:underline mb-4 inline-block">
        ← Back to course
      </Link>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">{quiz.title}</h1>
      <p className="text-slate-600 mb-6">Add or edit multiple-choice questions. Correct answer: A, B, C, or D.</p>
      <QuizQuestionsEditor courseId={courseId} quizId={quiz.id} questions={quiz.questions} />
    </div>
  );
}
