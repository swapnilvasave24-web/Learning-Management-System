import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { CreateCourseForm } from '@/components/instructor/CreateCourseForm';

export default async function NewCoursePage() {
  const session = await getSession();
  if (!session || (session.role !== 'INSTRUCTOR' && session.role !== 'ADMIN')) return null;
  if (session.role === 'ADMIN') redirect('/admin/courses');

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link href="/instructor" className="text-sm font-medium text-primary-600 hover:underline mb-4 inline-block">← Back to courses</Link>
      <h1 className="page-title mb-2">Create a new course</h1>
      <p className="page-subtitle mb-6">Add a title and optional description. You can add lectures, assignments, and quizzes after creating the course.</p>
      <CreateCourseForm />
    </div>
  );
}
