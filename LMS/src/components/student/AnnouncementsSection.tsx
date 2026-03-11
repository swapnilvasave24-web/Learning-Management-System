'use client';

import type { Announcement } from '@prisma/client';

export function AnnouncementsSection({ announcements }: { announcements: Announcement[] }) {
  if (announcements.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        No announcements yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {announcements.map((a) => (
        <div key={a.id} className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-900 mb-1">{a.title}</h3>
          <p className="text-sm text-slate-500 mb-2">{new Date(a.createdAt).toLocaleString()}</p>
          <p className="text-slate-700 whitespace-pre-wrap">{a.content}</p>
        </div>
      ))}
    </div>
  );
}
