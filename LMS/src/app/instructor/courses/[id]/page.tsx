import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { InstructorCourseTabs } from '@/components/instructor/InstructorCourseTabs';
import { InstructorCourseContent } from '@/components/instructor/InstructorCourseContent';

export default async function InstructorCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || (session.role !== 'INSTRUCTOR' && session.role !== 'ADMIN')) return null;

  const course = await prisma.course.findFirst({
    where: session.role === 'ADMIN' ? { id } : { id, instructorId: session.userId },
    include: {
      lectures: { orderBy: { order: 'asc' } },
      assignments: { orderBy: { dueDate: 'asc' } },
      notes: true,
      quizzes: { include: { _count: { select: { questions: true } } } },
      announcements: { orderBy: { createdAt: 'desc' } },
      enrollments: { include: { student: { select: { id: true, name: true, email: true } } } },
    },
  });

  if (!course) notFound();

  const submissions = await prisma.assignmentSubmission.findMany({
    where: { assignment: { courseId: id } },
    include: { assignment: true, student: { select: { id: true, name: true, email: true } } },
  });

  const quizAttempts = await prisma.quizAttempt.findMany({
    where: { quiz: { courseId: id } },
    include: { quiz: true, student: { select: { id: true, name: true, email: true } } },
  });

  const lectureProgress = await prisma.lectureProgress.findMany({
    where: { lecture: { courseId: id } },
    include: { lecture: true, student: { select: { id: true, name: true } } },
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="mb-6">
        <Link href="/instructor" className="text-sm font-medium text-primary-600 hover:underline mb-2 inline-block">← Back to courses</Link>
        <h1 className="page-title">{course.title}</h1>
        {course.description && <p className="page-subtitle">{course.description}</p>}
      </div>

      <InstructorCourseTabs courseId={course.id} />
      <InstructorCourseContent
        courseId={course.id}
        course={course}
        submissions={submissions}
        quizAttempts={quizAttempts}
        lectureProgress={lectureProgress}
      />
    </div>
  );
}
