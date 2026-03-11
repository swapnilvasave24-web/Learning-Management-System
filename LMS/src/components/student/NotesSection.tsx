'use client';

import type { Note } from '@prisma/client';

export function NotesSection({ notes }: { notes: Note[] }) {
  if (notes.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        No notes yet.
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {notes.map((note) => (
        <div key={note.id} className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-900 mb-2">{note.title}</h3>
          <a
            href={note.fileUrl}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-lg bg-primary-50 px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100"
          >
            Download
          </a>
        </div>
      ))}
    </div>
  );
}
