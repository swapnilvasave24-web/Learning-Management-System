'use client';

import { useState } from 'react';
import type { Note } from '@prisma/client';

export function InstructorNotes({ courseId, notes }: { courseId: string; notes: Note[] }) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError('Select a file');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('courseId', courseId);
      form.append('title', title);
      const res = await fetch('/api/instructor/notes', {
        method: 'POST',
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to upload note');
        return;
      }
      setTitle('');
      setFile(null);
      setShowForm(false);
      window.location.reload();
    } catch {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Notes (downloadable files)</h2>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-primary-600 text-white text-sm font-medium px-4 py-2 hover:bg-primary-700"
        >
          {showForm ? 'Cancel' : 'Add note'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{error}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              placeholder="e.g. Chapter 1 Summary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">File (PDF, DOC, etc.)</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              required
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary-50 file:text-primary-700"
            />
          </div>
          <button type="submit" disabled={loading} className="rounded-lg bg-primary-600 text-white px-4 py-2 hover:bg-primary-700 disabled:opacity-50">
            {loading ? 'Uploading…' : 'Upload note'}
          </button>
        </form>
      )}

      {notes.length === 0 && !showForm ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          No notes yet. Upload files for students to download.
        </div>
      ) : (
        <div className="space-y-2">
          {notes.map((n) => (
            <div key={n.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between">
              <h3 className="font-medium text-slate-900">{n.title}</h3>
              <a href={n.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:underline">
                View file
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
