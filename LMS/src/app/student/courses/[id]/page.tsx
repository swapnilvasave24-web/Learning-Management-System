import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { CourseTabs } from '@/components/student/CourseTabs';
import { CourseContent } from '@/components/student/CourseContent';

export default async function StudentCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== 'STUDENT') return null;

  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId: session.userId, courseId: id } },
    include: {
      course: {
        include: {
          instructor: { select: { name: true } },
          lectures: { orderBy: { order: 'asc' } },
          assignments: { orderBy: { dueDate: 'asc' } },
          notes: true,
          quizzes: { include: { _count: { select: { questions: true } } } },
          announcements: { orderBy: { createdAt: 'desc' }, take: 20 },
        },
      },
    },
  });

  if (!enrollment) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="card p-6 text-center">
          <p className="text-slate-600">You are not enrolled. <Link href={`/student/courses/${id}/enroll`} className="font-semibold text-primary-600 hover:underline">Enroll now</Link></p>
        </div>
      </div>
    );
  }

  const course = enrollment.course;

  const progress = await prisma.lectureProgress.findMany({
    where: { studentId: session.userId, lectureId: { in: course.lectures.map((l) => l.id) } },
  });
  const submissionMap = await prisma.assignmentSubmission.findMany({
    where: { studentId: session.userId, assignmentId: { in: course.assignments.map((a) => a.id) } },
  }).then((list) => new Map(list.map((s) => [s.assignmentId, s])));
  const quizAttempts = await prisma.quizAttempt.findMany({
    where: { studentId: session.userId, quizId: { in: course.quizzes.map((q) => q.id) } },
  });

  const progressByLecture = new Map(progress.map((p) => [p.lectureId, p]));
  const submissionsByAssignment = Object.fromEntries(
    Array.from(submissionMap.entries()).map(([k, s]) => [
      k,
      { fileUrl: s.fileUrl, submittedAt: s.submittedAt, score: s.score ?? undefined },
    ])
  );
  const quizAttemptsByQuiz = new Map(quizAttempts.map((a) => [a.quizId, a]));

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="mb-6">
        <Link href="/student" className="text-sm font-medium text-primary-600 hover:underline mb-2 inline-block">← Back to courses</Link>
        <h1 className="page-title">{course.title}</h1>
        <p className="page-subtitle">{course.instructor.name}</p>
      </div>

      <CourseTabs />
      <CourseContent
        courseId={course.id}
        lectures={course.lectures}
        assignments={course.assignments}
        notes={course.notes}
        quizzes={course.quizzes}
        announcements={course.announcements}
        progressByLecture={Object.fromEntries(progressByLecture)}
        submissionsByAssignment={submissionsByAssignment}
        quizAttemptsByQuiz={Object.fromEntries(quizAttemptsByQuiz)}
        studentId={session.userId}
      />
    </div>
  );
}
