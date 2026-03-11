'use client';

import { useState, useEffect } from 'react';
import type { Quiz } from '@prisma/client';

type QuizWithAttempt = Quiz & {
  _count?: { questions: number };
  attempt?: { score: number; maxScore: number };
};

export function QuizzesSection({
  courseId,
  quizzes,
  studentId,
}: {
  courseId: string;
  quizzes: QuizWithAttempt[];
  studentId: string;
}) {
  const [activeQuiz, setActiveQuiz] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (quizzes.length === 0) {
    return (
      <div className="card-premium p-12 text-center animate-scale-in">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center">
          <span className="text-3xl">✅</span>
        </div>
        <p className="text-slate-500 text-lg font-medium">No quizzes yet</p>
        <p className="text-slate-400 text-sm mt-1">Your instructor will create quizzes soon</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {quizzes.map((q, index) => (
        <div key={q.id} className="card-premium p-6 animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-4 flex-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-emerald-500/30 shrink-0">
                ✅
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg mb-2">{q.title}</h3>
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">❓</span>
                    <span className="text-slate-600 font-medium">{q._count?.questions ?? 0} questions</span>
                  </div>
                  {q.attempt && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 border border-emerald-300/50">
                      <span className="text-emerald-500">⭐</span>
                      <span className="text-sm font-bold text-emerald-700">
                        Best: {q.attempt.score}/{q.attempt.maxScore}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {activeQuiz === q.id ? (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span className="animate-spin">⏳</span>
                <span>Loading...</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setActiveQuiz(q.id)}
                className="shrink-0 px-5 py-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white font-bold shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/35 hover:scale-105 transition-all duration-300"
              >
                {q.attempt ? '🔄 Retake' : '▶️ Start Quiz'}
              </button>
            )}
          </div>
          {activeQuiz === q.id && (
            <QuizAttempt
              quizId={q.id}
              courseId={courseId}
              onClose={() => setActiveQuiz(null)}
              onDone={() => {
                setActiveQuiz(null);
                window.location.reload();
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function QuizAttempt({
  quizId,
  courseId,
  onClose,
  onDone,
}: {
  quizId: string;
  courseId: string;
  onClose: () => void;
  onDone: () => void;
}) {
  const [questions, setQuestions] = useState<Array<{
    id: string;
    question: string;
    optionA: string;
    optionB: string;
    optionC: string | null;
    optionD: string | null;
    correctAnswer: string;
    points: number;
  }> | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; maxScore: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setQuestions(null);
    setResult(null);
    fetch(`/api/student/quizzes/${quizId}/questions`)
      .then((r) => r.json())
      .then((data) => {
        setQuestions(data.questions || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [quizId]);

  if (loading && !questions) {
    return <div className="mt-4 text-slate-500">Loading questions…</div>;
  }

  if (result) {
    const pct = Math.round((result.score / result.maxScore) * 100);
    return (
      <div className="mt-6 p-6 rounded-lg bg-slate-50 border border-slate-200">
        <h4 className="font-semibold text-slate-900 mb-2">Quiz result</h4>
        <p className="text-2xl font-bold text-primary-600">
          {result.score} / {result.maxScore} ({pct}%)
        </p>
        <p className="text-slate-600 mt-2">
          {pct >= 70 ? 'Well done!' : 'Review the material and try again.'}
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onDone}
            className="rounded-lg bg-primary-600 text-white px-4 py-2 hover:bg-primary-700"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="mt-4 text-slate-500">
        No questions in this quiz.
        <button type="button" onClick={onClose} className="ml-2 text-primary-600 hover:underline">Close</button>
      </div>
    );
  }

  async function submit() {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/student/quizzes/${quizId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId, answers }),
      });
      const data = await res.json();
      if (data.score != null) setResult({ score: data.score, maxScore: data.maxScore });
    } finally {
      setSubmitting(false);
    }
  }

  const options = ['A', 'B', 'C', 'D'] as const;

  return (
    <div className="mt-6 space-y-6 border-t border-slate-200 pt-6">
      {questions.map((q, i) => (
        <div key={q.id} className="space-y-2">
          <p className="font-medium text-slate-900">
            {i + 1}. {q.question}
          </p>
          <div className="flex flex-col gap-2 pl-4">
            {(['optionA', 'optionB', 'optionC', 'optionD'] as const).map((key, idx) => {
              const val = q[key];
              if (!val) return null;
              const letter = options[idx];
              return (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name={q.id}
                    value={letter}
                    checked={answers[q.id] === letter}
                    onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: letter }))}
                    className="rounded-full border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-slate-700">{val}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={submit}
          disabled={submitting || Object.keys(answers).length < questions.length}
          className="rounded-lg bg-primary-600 text-white font-medium px-6 py-2 hover:bg-primary-700 disabled:opacity-50"
        >
          {submitting ? 'Submitting…' : 'Submit quiz'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 px-6 py-2 text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
