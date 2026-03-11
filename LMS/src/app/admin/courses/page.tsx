import Link from 'next/link';
import { prisma } from '@/lib/db';
import { AdminCoursesTable } from '@/components/admin/AdminCoursesTable';

export default async function AdminCoursesPage() {
  const courses = await prisma.course.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      instructor: { select: { id: true, name: true, email: true } },
      _count: {
        select: { enrollments: true, lectures: true, assignments: true, quizzes: true },
      },
    },
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="page-title mb-2">All Courses</h1>
      <p className="page-subtitle mb-6">View and manage all courses in the system.</p>
      <AdminCoursesTable courses={courses} />
    </div>
  );
}
