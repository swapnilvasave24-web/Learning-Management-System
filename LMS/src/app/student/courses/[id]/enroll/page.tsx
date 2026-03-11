import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { EnrollButton } from '@/components/EnrollButton';

export default async function EnrollPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== 'STUDENT') return null;

  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      instructor: { select: { name: true } },
      _count: { select: { lectures: true, assignments: true, quizzes: true } },
    },
  });

  if (!course) notFound();

  const existing = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId: session.userId, courseId: id } },
  });

  if (existing) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="card p-6 text-center">
          <p className="text-slate-600">You are already enrolled. <Link href={`/student/courses/${id}`} className="font-semibold text-primary-600 hover:underline">Open course</Link></p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link href="/student" className="text-sm font-medium text-primary-600 hover:underline mb-4 inline-block">← Back to courses</Link>
      <div className="card p-8">
        <h1 className="page-title mb-2">{course.title}</h1>
        <p className="text-slate-500 mb-4">{course.instructor.name}</p>
        {course.description && <p className="text-slate-600 mb-6 leading-relaxed">{course.description}</p>}
        <div className="flex flex-wrap gap-4 text-sm text-slate-500 mb-8">
          <span>{course._count.lectures} lectures</span>
          <span>{course._count.assignments} assignments</span>
          <span>{course._count.quizzes} quizzes</span>
        </div>
        <EnrollButton courseId={course.id} />
      </div>
    </div>
  );
}
