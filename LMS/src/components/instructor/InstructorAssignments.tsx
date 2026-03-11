'use client';

import { useState } from 'react';
import type { Assignment } from '@prisma/client';
import type { AssignmentSubmission } from '@prisma/client';

type SubmissionWithStudent = AssignmentSubmission & {
  student: { id: string; name: string; email: string };
};

type SubmissionWithAssignment = AssignmentSubmission & {
  assignment: Assignment;
  student: { id: string; name: string; email: string };
};

export function InstructorAssignments({
  courseId,
  assignments,
  submissions,
}: {
  courseId: string;
  assignments: Assignment[];
  submissions: SubmissionWithAssignment[];
}) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [maxScore, setMaxScore] = useState(100);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [grading, setGrading] = useState<{ id: string; score: string; feedback: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/instructor/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          title,
          description: description || undefined,
          dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
          maxScore: maxScore || 100,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to add assignment');
        return;
      }
      setTitle('');
      setDescription('');
      setDueDate('');
      setShowForm(false);
      window.location.reload();
    } catch {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function saveGrade(submissionId: string, score: number, feedback: string) {
    try {
      await fetch('/api/instructor/submissions/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId, score, feedback }),
      });
      setGrading(null);
      window.location.reload();
    } catch {}
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Assignments (with deadlines)</h2>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-primary-600 text-white text-sm font-medium px-4 py-2 hover:bg-primary-700"
        >
          {showForm ? 'Cancel' : 'Add assignment'}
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
              placeholder="e.g. Essay 1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Due date</label>
              <input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Max score</label>
              <input
                type="number"
                min={1}
                value={maxScore}
                onChange={(e) => setMaxScore(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="rounded-lg bg-primary-600 text-white px-4 py-2 hover:bg-primary-700 disabled:opacity-50">
            {loading ? 'Adding…' : 'Add assignment'}
          </button>
        </form>
      )}

      {assignments.length === 0 && !showForm ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          No assignments yet. Add an assignment with a due date.
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => {
            const due = new Date(a.dueDate);
            const pastDue = due < new Date();
            const subs = submissions.filter((s) => s.assignmentId === a.id);
            return (
              <div key={a.id} className="rounded-xl border border-slate-200 bg-white p-6">
                <h3 className="font-semibold text-slate-900">{a.title}</h3>
                <p className="text-sm text-slate-500 mb-2">
                  Due: {due.toLocaleString()} {pastDue && <span className="text-amber-600">(Past due)</span>}
                </p>
                <p className="text-sm text-slate-600 mb-4">{subs.length} submission(s)</p>
                <div className="space-y-2">
                  {subs.map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3">
                      <div>
                        <span className="font-medium text-slate-900">{s.student.name}</span>
                        <span className="text-slate-500 text-sm ml-2">{s.student.email}</span>
                        {s.score != null && <span className="ml-2 text-slate-600">Score: {s.score}/{a.maxScore}</span>}
                      </div>
                      <div className="flex items-center gap-2">
                        <a href={s.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:underline">
                          View submission
                        </a>
                        {grading?.id === s.id ? (
                          <div className="flex gap-2 items-center">
                            <input
                              type="number"
                              min={0}
                              max={a.maxScore}
                              value={grading.score}
                              onChange={(e) => setGrading((g) => g ? { ...g, score: e.target.value } : null)}
                              className="w-16 rounded border border-slate-300 px-2 py-1 text-sm"
                            />
                            <input
                              type="text"
                              placeholder="Feedback"
                              value={grading.feedback}
                              onChange={(e) => setGrading((g) => g ? { ...g, feedback: e.target.value } : null)}
                              className="rounded border border-slate-300 px-2 py-1 text-sm w-32"
                            />
                            <button
                              type="button"
                              onClick={() => saveGrade(s.id, Number(grading.score), grading.feedback)}
                              className="text-sm bg-primary-600 text-white px-2 py-1 rounded"
                            >
                              Save
                            </button>
                            <button type="button" onClick={() => setGrading(null)} className="text-sm text-slate-500">Cancel</button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setGrading({ id: s.id, score: String(s.score ?? ''), feedback: s.feedback ?? '' })}
                            className="text-sm text-primary-600 hover:underline"
                          >
                            Grade
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
