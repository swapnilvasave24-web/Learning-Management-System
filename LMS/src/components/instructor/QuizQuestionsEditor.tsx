'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { QuizQuestion } from '@prisma/client';

export function QuizQuestionsEditor({
  courseId,
  quizId,
  questions: initialQuestions,
}: {
  courseId: string;
  quizId: string;
  questions: QuizQuestion[];
}) {
  const router = useRouter();
  const [questions, setQuestions] = useState(initialQuestions);
  const [showForm, setShowForm] = useState(false);
  const [question, setQuestion] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [points, setPoints] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/instructor/quizzes/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quizId,
          question,
          optionA,
          optionB,
          optionC: optionC || undefined,
          optionD: optionD || undefined,
          correctAnswer,
          points,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to add question');
        return;
      }
      setQuestions((prev) => [...prev, data.question]);
      setQuestion('');
      setOptionA('');
      setOptionB('');
      setOptionC('');
      setOptionD('');
      setCorrectAnswer('A');
      setShowForm(false);
    } catch {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(questionId: string) {
    if (!confirm('Delete this question?')) return;
    try {
      await fetch(`/api/instructor/quizzes/questions/${questionId}`, { method: 'DELETE' });
      setQuestions((prev) => prev.filter((q) => q.id !== questionId));
      router.refresh();
    } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Questions ({questions.length})</h2>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-primary-600 text-white text-sm font-medium px-4 py-2 hover:bg-primary-700"
        >
          {showForm ? 'Cancel' : 'Add question'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{error}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Question</label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              placeholder="e.g. What does HTML stand for?"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {(['A', 'B', 'C', 'D'] as const).map((letter) => (
              <div key={letter}>
                <label className="block text-sm font-medium text-slate-700 mb-1">Option {letter}</label>
                <input
                  type="text"
                  value={letter === 'A' ? optionA : letter === 'B' ? optionB : letter === 'C' ? optionC : optionD}
                  onChange={(e) => {
                    if (letter === 'A') setOptionA(e.target.value);
                    if (letter === 'B') setOptionB(e.target.value);
                    if (letter === 'C') setOptionC(e.target.value);
                    if (letter === 'D') setOptionD(e.target.value);
                  }}
                  required={letter === 'A' || letter === 'B'}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                />
              </div>
            ))}
          </div>
          <div className="flex gap-4 items-center">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Correct answer</label>
              <select
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value as 'A' | 'B' | 'C' | 'D')}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              >
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Points</label>
              <input
                type="number"
                min={1}
                value={points}
                onChange={(e) => setPoints(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="rounded-lg bg-primary-600 text-white px-4 py-2 hover:bg-primary-700 disabled:opacity-50">
            {loading ? 'Adding…' : 'Add question'}
          </button>
        </form>
      )}

      <div className="space-y-2">
        {questions.map((q, i) => (
          <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-4">
            <div>
              <p className="font-medium text-slate-900">{i + 1}. {q.question}</p>
              <p className="text-sm text-slate-500 mt-1">
                A: {q.optionA} · B: {q.optionB}
                {q.optionC && ` · C: ${q.optionC}`}
                {q.optionD && ` · D: ${q.optionD}`}
              </p>
              <p className="text-xs text-slate-400 mt-1">Correct: {q.correctAnswer} · {q.points} pt(s)</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(q.id)}
              className="text-sm text-red-600 hover:underline shrink-0"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
