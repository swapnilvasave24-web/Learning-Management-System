import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { AIMentorClient } from '@/components/student/AIMentorClient';
import { prisma } from '@/lib/db';

export default async function AIMentorPage() {
  const session = await getSession();
  if (!session || session.role !== 'STUDENT') redirect('/');

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: session.userId },
    include: { course: { select: { id: true, title: true } } },
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="page-title mb-2">AI Academic Mentor</h1>
      <p className="page-subtitle mb-6">
        Get personalized improvement tips based on your lecture completion, assignment submissions, and quiz performance.
      </p>

      <AIMentorClient courses={enrollments.map((e) => ({ id: e.course.id, title: e.course.title }))} />
    </div>
  );
}
