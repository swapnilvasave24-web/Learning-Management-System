'use client';

import { useState } from 'react';
import type { Lecture } from '@prisma/client';

export function InstructorLectures({ courseId, lectures }: { courseId: string; lectures: Lecture[] }) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [youtubePlaylistUrl, setYoutubePlaylistUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/instructor/lectures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId, title, youtubePlaylistUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to add lecture');
        return;
      }
      setTitle('');
      setYoutubePlaylistUrl('');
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
        <h2 className="text-lg font-semibold text-slate-900">Lectures (YouTube playlists)</h2>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-primary-600 text-white text-sm font-medium px-4 py-2 hover:bg-primary-700"
        >
          {showForm ? 'Cancel' : 'Add lecture'}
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
              placeholder="e.g. HTML Basics"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">YouTube playlist URL</label>
            <input
              type="url"
              value={youtubePlaylistUrl}
              onChange={(e) => setYoutubePlaylistUrl(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              placeholder="https://www.youtube.com/playlist?list=..."
            />
          </div>
          <button type="submit" disabled={loading} className="rounded-lg bg-primary-600 text-white px-4 py-2 hover:bg-primary-700 disabled:opacity-50">
            {loading ? 'Adding…' : 'Add lecture'}
          </button>
        </form>
      )}

      {lectures.length === 0 && !showForm ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          No lectures yet. Add a YouTube playlist for students to watch.
        </div>
      ) : (
        <div className="space-y-2">
          {lectures.map((l) => (
            <div key={l.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between">
              <div>
                <h3 className="font-medium text-slate-900">{l.title}</h3>
                <a href={l.youtubePlaylistUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:underline truncate block max-w-md">
                  {l.youtubePlaylistUrl}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
