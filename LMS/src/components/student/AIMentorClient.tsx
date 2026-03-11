'use client';

import { useState, useEffect } from 'react';

type MentorTip = { type: string; title: string; content: string };
type Analysis = { tips: MentorTip[]; riskLevel: string; riskScore: number; summary: string };

export function AIMentorClient({ courses }: { courses: { id: string; title: string }[] }) {
  const [courseId, setCourseId] = useState<string>('');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setAnalysis(null);
  }, [courseId]);

  async function runAnalysis() {
    setLoading(true);
    setError('');
    try {
      const url = courseId ? `/api/student/ai-mentor?courseId=${encodeURIComponent(courseId)}` : '/api/student/ai-mentor';
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Analysis failed');
        return;
      }
      setAnalysis(data);
    } catch {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <label className="block text-sm font-medium text-slate-700 mb-2">Analyze for course (optional)</label>
        <select
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
        >
          <option value="">All my courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={runAnalysis}
          disabled={loading}
          className="mt-4 rounded-lg bg-primary-600 text-white font-medium px-6 py-2.5 hover:bg-primary-700 disabled:opacity-50"
        >
          {loading ? 'Analyzing…' : 'Get my analysis'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">
          {error}
        </div>
      )}

      {analysis && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-2">Summary</h2>
            <p className="text-slate-700">{analysis.summary}</p>
            <div className="mt-4 flex items-center gap-4">
              <span className="text-sm text-slate-500">Risk level:</span>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${
                  analysis.riskLevel === 'high'
                    ? 'bg-red-100 text-red-800'
                    : analysis.riskLevel === 'medium'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {analysis.riskLevel}
              </span>
              <span className="text-sm text-slate-500">Risk score: {analysis.riskScore}/100</span>
            </div>
          </div>

          {analysis.tips.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Personalized tips</h2>
              <ul className="space-y-4">
                {analysis.tips.map((tip, i) => (
                  <li key={i} className="flex gap-3">
                    <span
                      className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        tip.type === 'warning'
                          ? 'bg-amber-100 text-amber-800'
                          : tip.type === 'improvement'
                          ? 'bg-primary-100 text-primary-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {tip.type === 'warning' ? '!' : tip.type === 'improvement' ? '↑' : '✓'}
                    </span>
                    <div>
                      <p className="font-medium text-slate-900">{tip.title}</p>
                      <p className="text-sm text-slate-600 mt-0.5">{tip.content}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
