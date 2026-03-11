'use client';

import { useState } from 'react';
import type { Quiz } from '@prisma/client';
import type { QuizAttempt } from '@prisma/client';

export function InstructorQuizzes({
  courseId,
  quizzes,
  quizAttempts,
}: {
  courseId: string;
  quizzes: (Quiz & { _count?: { questions: number } })[];
  quizAttempts: (QuizAttempt & { quiz: Quiz; student: { id: string; name: string; email: string } })[];
}) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [addingQuestions, setAddingQuestions] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/instructor/quizzes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId, title }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to create quiz');
        return;
      }
      setTitle('');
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
        <h2 className="text-lg font-semibold text-slate-900">Quizzes</h2>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-primary-600 text-white text-sm font-medium px-4 py-2 hover:bg-primary-700"
        >
          {showForm ? 'Cancel' : 'Create quiz'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{error}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Quiz title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              placeholder="e.g. Module 1 Quiz"
            />
          </div>
          <button type="submit" disabled={loading} className="rounded-lg bg-primary-600 text-white px-4 py-2 hover:bg-primary-700 disabled:opacity-50">
            {loading ? 'Creating…' : 'Create quiz'}
          </button>
        </form>
      )}

      {quizzes.length === 0 && !showForm ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          No quizzes yet. Create a quiz and add questions.
        </div>
      ) : (
        <div className="space-y-4">
          {quizzes.map((q) => {
            const attempts = quizAttempts.filter((a) => a.quizId === q.id);
            const avgScore = attempts.length
              ? Math.round(
                  (attempts.reduce((sum, a) => sum + (a.score / a.maxScore) * 100, 0) / attempts.length)
                )
              : null;
            return (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-slate-900">{q.title}</h3>
                    <p className="text-sm text-slate-500">
                      {q._count?.questions ?? 0} questions · {attempts.length} attempt(s)
                      {avgScore != null && ` · Avg score: ${avgScore}%`}
                    </p>
                  </div>
                  <a
                    href={`/instructor/courses/${courseId}/quizzes/${q.id}`}
                    className="text-sm text-primary-600 hover:underline"
                  >
                    Add / edit questions
                  </a>
                </div>
                {attempts.length > 0 && (
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 space-y-2">
                    <p className="text-sm font-medium text-slate-700">Attempts</p>
                    {attempts.map((a) => (
                      <div key={a.id} className="flex justify-between text-sm text-slate-600">
                        <span>{a.student.name}</span>
                        <span>{a.score}/{a.maxScore} ({Math.round((a.score / a.maxScore) * 100)}%)</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
