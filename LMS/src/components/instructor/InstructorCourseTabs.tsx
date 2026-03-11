'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

const TABS = [
  { id: 'lectures', label: 'Lectures' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'notes', label: 'Notes' },
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'students', label: 'Students & Progress' },
] as const;

export function InstructorCourseTabs({ courseId }: { courseId: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = (searchParams.get('tab') as (typeof TABS)[number]['id']) || 'lectures';

  return (
    <div className="border-b border-slate-200 mb-6 overflow-x-auto">
      <nav className="flex gap-1 min-w-max p-1 bg-slate-100/80 rounded-t-xl">
        {TABS.map((tab) => (
          <Link
            key={tab.id}
            href={`${pathname}?tab=${tab.id}`}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
              current === tab.id
                ? 'bg-white text-primary-600 shadow-card'
                : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
