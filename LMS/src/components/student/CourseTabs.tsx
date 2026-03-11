'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

const TABS = [
  { id: 'lectures', label: 'Lectures' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'notes', label: 'Notes' },
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'progress', label: 'Progress' },
  { id: 'announcements', label: 'Announcements' },
] as const;

export function CourseTabs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = (searchParams.get('tab') as (typeof TABS)[number]['id']) || 'lectures';

  return (
    <div className="border-b border-slate-200/50 mb-8 overflow-x-auto">
      <nav className="flex gap-2 min-w-max p-1.5 bg-gradient-to-r from-slate-100/80 to-slate-50 rounded-t-2xl shadow-sm">
        {TABS.map((tab) => {
          const icons: Record<string, string> = {
            lectures: '🎥',
            assignments: '📝',
            notes: '📄',
            quizzes: '✅',
            progress: '📊',
            announcements: '📢',
          };
          return (
            <Link
              key={tab.id}
              href={`${pathname}?tab=${tab.id}`}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-300 relative overflow-hidden group ${
                current === tab.id
                  ? 'bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-xl shadow-primary-500/25'
                  : 'text-slate-600 hover:bg-white/80 hover:text-primary-600 hover:shadow-sm'
              }`}
            >
              {current === tab.id && (
                <span className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></span>
              )}
              <span className="text-base">{icons[tab.id]}</span>
              <span className="relative z-10">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
