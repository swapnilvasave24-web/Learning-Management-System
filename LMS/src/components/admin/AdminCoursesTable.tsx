'use client';

import Link from 'next/link';
import { useState } from 'react';

type CourseRow = {
  id: string;
  title: string;
  description: string | null;
  instructorId: string;
  instructor: { id: string; name: string; email: string };
  _count: { enrollments: number; lectures: number; assignments: number; quizzes: number };
};

export function AdminCoursesTable({ courses }: { courses: CourseRow[] }) {
  const [deleting, setDeleting] = useState<string | null>(null);

  async function deleteCourse(courseId: string) {
    if (!confirm('Delete this course? All lectures, assignments, quizzes, enrollments, and submissions will be removed.')) return;
    setDeleting(courseId);
    try {
      const res = await fetch('/api/admin/courses/' + courseId, { method: 'DELETE' });
      if (res.ok) window.location.reload();
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80">
              <th className="text-left p-4 font-semibold text-slate-700 text-sm">Course</th>
              <th className="text-left p-4 font-semibold text-slate-700 text-sm">Instructor</th>
              <th className="text-left p-4 font-semibold text-slate-700 text-sm">Content</th>
              <th className="text-left p-4 font-semibold text-slate-700 text-sm">Enrollments</th>
              <th className="text-right p-4 font-semibold text-slate-700 text-sm">Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 transition-colors">
                <td className="p-4">
                  <p className="font-medium text-slate-900">{c.title}</p>
                  {c.description && <p className="text-sm text-slate-500 line-clamp-1 mt-0.5">{c.description}</p>}
                </td>
                <td className="p-4">
                  <p className="text-slate-700 font-medium">{c.instructor.name}</p>
                  <p className="text-xs text-slate-500">{c.instructor.email}</p>
                </td>
                <td className="p-4 text-sm text-slate-600">
                  {c._count.lectures} lectures · {c._count.assignments} assignments · {c._count.quizzes} quizzes
                </td>
                <td className="p-4 text-slate-600 font-medium">{c._count.enrollments}</td>
                <td className="p-4 text-right">
                  <Link href={`/instructor/courses/${c.id}`} className="text-sm font-medium text-primary-600 hover:underline mr-3">
                    View (as instructor)
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteCourse(c.id)}
                    disabled={deleting === c.id}
                    className="text-sm font-medium text-rose-600 hover:underline disabled:opacity-50"
                  >
                    {deleting === c.id ? 'Deleting…' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {courses.length === 0 && (
        <div className="p-12 text-center text-slate-500">No courses yet.</div>
      )}
    </div>
  );
}
