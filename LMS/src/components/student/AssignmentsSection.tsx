'use client';

import { useState } from 'react';
import type { Assignment } from '@prisma/client';

type AssignmentWithSubmission = Assignment & {
  submission?: { fileUrl: string; submittedAt: Date; score?: number };
};

export function AssignmentsSection({
  courseId,
  assignments,
  studentId,
}: {
  courseId: string;
  assignments: AssignmentWithSubmission[];
  studentId: string;
}) {
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState('');

  function isPastDue(dueDate: Date) {
    return new Date(dueDate) < new Date();
  }

  async function handleUpload(assignmentId: string, file: File) {
    setError('');
    setUploading(assignmentId);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('assignmentId', assignmentId);
      form.append('courseId', courseId);

      const res = await fetch('/api/student/submit-assignment', {
        method: 'POST',
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Upload failed');
        return;
      }
      window.location.reload();
    } catch {
      setError('Upload failed');
    } finally {
      setUploading(null);
    }
  }

  if (assignments.length === 0) {
    return (
      <div className="card-premium p-12 text-center animate-scale-in">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center">
          <span className="text-3xl">📝</span>
        </div>
        <p className="text-slate-500 text-lg font-medium">No assignments yet</p>
        <p className="text-slate-400 text-sm mt-1">Your instructor will post assignments soon</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl bg-gradient-to-r from-red-50 to-rose-50 border border-red-200/80 text-red-700 text-sm px-4 py-3.5 flex items-start gap-3 animate-scale-in shadow-sm">
          <span className="text-lg shrink-0">⚠️</span>
          <span>{error}</span>
        </div>
      )}
      {assignments.map((a, index) => {
        const due = new Date(a.dueDate);
        const pastDue = isPastDue(a.dueDate);
        const submitted = a.submission;

        return (
          <div key={a.id} className="card-premium p-6 animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-amber-500/30 shrink-0">
                📝
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-900 text-lg mb-2">{a.title}</h3>
                {a.description && <p className="text-sm text-slate-600 mb-3 leading-relaxed">{a.description}</p>}
                
                <div className="flex flex-wrap items-center gap-4 text-sm mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">📅</span>
                    <span className="text-slate-600 font-medium">
                      Due: {due.toLocaleDateString()}
                    </span>
                    {pastDue && <span className="px-2 py-0.5 text-xs font-bold text-amber-700 bg-amber-100 rounded-full">Past due</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">📊</span>
                    <span className="text-slate-600">Max Score: {a.maxScore}</span>
                  </div>
                </div>

                {a.fileUrl && (
                  <div className="mb-4">
                    <a 
                      href={a.fileUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700 px-4 py-2 rounded-lg hover:bg-primary-50 transition-all"
                    >
                      <span>📎</span>
                      Download assignment file
                    </a>
                  </div>
                )}

                {submitted ? (
                  <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200/50">
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">✅</span>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-emerald-800 mb-1">Submitted Successfully</p>
                        <p className="text-sm text-emerald-700">
                          {new Date(submitted.submittedAt).toLocaleString()}
                        </p>
                        {submitted.score != null && (
                          <p className="text-sm font-bold text-emerald-800 mt-2">
                            Score: {submitted.score}/{a.maxScore}
                          </p>
                        )}
                        <a 
                          href={submitted.fileUrl} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800 mt-2 hover:underline"
                        >
                          View your submission →
                        </a>
                      </div>
                    </div>
                  </div>
                ) : pastDue ? (
                  <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 border border-amber-200/50">
                    <div className="flex items-start gap-3">
                      <span className="text-xl">⏰</span>
                      <p className="text-sm text-amber-700 font-medium">
                        Submission is closed after the due date
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-primary-50/50 border border-primary-200/50">
                    <label className="block text-sm font-bold text-slate-700 mb-3">📤 Upload your submission</label>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt,.zip"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUpload(a.id, file);
                      }}
                      disabled={!!uploading}
                      className="block w-full text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:bg-gradient-to-br file:from-primary-500 file:to-primary-700 file:text-white file:font-bold file:shadow-lg file:shadow-primary-500/25 hover:file:shadow-xl hover:file:shadow-primary-500/35 file:cursor-pointer file:transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    {uploading === a.id && (
                      <div className="flex items-center gap-2 mt-2 text-sm text-primary-600">
                        <span className="animate-spin">⏳</span>
                        <span>Uploading...</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
