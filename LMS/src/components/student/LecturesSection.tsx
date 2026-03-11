'use client';

import { useState } from 'react';
import type { Lecture } from '@prisma/client';

type LectureWithProgress = Lecture & { progress?: { completed: boolean } };

export function LecturesSection({
  courseId,
  lectures,
  studentId,
}: {
  courseId: string;
  lectures: LectureWithProgress[];
  studentId: string;
}) {
  const [marking, setMarking] = useState<string | null>(null);

  async function markComplete(lectureId: string) {
    setMarking(lectureId);
    try {
      await fetch('/api/student/lecture-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId, lectureId, completed: true }),
      });
      window.location.reload();
    } finally {
      setMarking(null);
    }
  }

  if (lectures.length === 0) {
    return (
      <div className="card-premium p-12 text-center animate-scale-in">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
          <span className="text-3xl">🎥</span>
        </div>
        <p className="text-slate-500 text-lg font-medium">No lectures yet</p>
        <p className="text-slate-400 text-sm mt-1">The instructor will add a YouTube playlist soon</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {lectures.map((lecture, index) => {
        const url = lecture.youtubePlaylistUrl;
        const embedId = url.includes('list=') ? url.split('list=')[1]?.split('&')[0] : null;
        const embedUrl = embedId
          ? `https://www.youtube.com/embed/videoseries?list=${embedId}`
          : url;

        return (
          <div key={lecture.id} className="card-premium overflow-hidden animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
            <div className="p-5 bg-gradient-to-r from-white to-primary-50/30 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold shadow-lg shadow-primary-500/30">
                  🎥
                </div>
                <h3 className="font-bold text-slate-900 text-lg">{lecture.title}</h3>
              </div>
              {lecture.progress?.completed ? (
                <span className="flex items-center gap-2 text-sm text-emerald-700 font-bold bg-gradient-to-br from-emerald-100 to-emerald-200 px-4 py-2 rounded-full border border-emerald-300/50 shadow-sm">
                  <span>✓</span>
                  Completed
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => markComplete(lecture.id)}
                  disabled={!!marking}
                  className="text-sm font-semibold text-primary-600 hover:text-primary-700 px-4 py-2 rounded-lg hover:bg-primary-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {marking === lecture.id ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin">⏳</span>
                      Marking...
                    </span>
                  ) : (
                    'Mark as complete'
                  )}
                </button>
              )}
            </div>
            <div className="aspect-video bg-slate-900 relative group">
              <iframe
                title={lecture.title}
                src={embedUrl}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
