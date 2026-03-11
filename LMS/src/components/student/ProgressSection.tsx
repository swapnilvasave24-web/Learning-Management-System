'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

type LectureWithProgress = { id: string; title: string; progress?: { completed: boolean } };
type AssignmentWithSubmission = { id: string; title: string; dueDate: Date; submission?: unknown };
type QuizWithAttempt = { id: string; title: string; attempt?: { score: number; maxScore: number } };

export function ProgressSection({
  lectures,
  assignments,
  quizzes,
}: {
  lectures: LectureWithProgress[];
  assignments: AssignmentWithSubmission[];
  quizzes: QuizWithAttempt[];
}) {
  const lecturesCompleted = lectures.filter((l) => l.progress?.completed).length;
  const lecturesTotal = lectures.length;
  const assignmentsSubmitted = assignments.filter((a) => a.submission).length;
  const assignmentsTotal = assignments.length;
  const quizzesTaken = quizzes.filter((q) => q.attempt).length;
  const quizzesTotal = quizzes.length;

  const lecturePct = lecturesTotal ? Math.round((lecturesCompleted / lecturesTotal) * 100) : 0;
  const assignmentPct = assignmentsTotal ? Math.round((assignmentsSubmitted / assignmentsTotal) * 100) : 0;
  const quizPct = quizzesTotal ? Math.round((quizzesTaken / quizzesTotal) * 100) : 0;

  const avgQuizScore =
    quizzes.filter((q) => q.attempt).length > 0
      ? Math.round(
          (quizzes
            .filter((q) => q.attempt)
            .reduce((sum, q) => sum + (q.attempt!.score / q.attempt!.maxScore) * 100, 0)) /
            quizzes.filter((q) => q.attempt).length
        )
      : 0;

  const barData = [
    { name: 'Lectures', completed: lecturesCompleted, total: lecturesTotal, pct: lecturePct },
    { name: 'Assignments', completed: assignmentsSubmitted, total: assignmentsTotal, pct: assignmentPct },
    { name: 'Quizzes', completed: quizzesTaken, total: quizzesTotal, pct: quizPct },
  ];

  const pieData = [
    { name: 'Lectures', value: lecturePct, color: '#0ea5e9' },
    { name: 'Assignments', value: assignmentPct, color: '#10b981' },
    { name: 'Quizzes', value: quizPct, color: '#f59e0b' },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-medium text-slate-500 mb-1">Lectures</h3>
          <p className="text-2xl font-bold text-slate-900">
            {lecturesCompleted} / {lecturesTotal}
          </p>
          <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-primary-500 transition-all"
              style={{ width: `${lecturePct}%` }}
            />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-medium text-slate-500 mb-1">Assignments submitted</h3>
          <p className="text-2xl font-bold text-slate-900">
            {assignmentsSubmitted} / {assignmentsTotal}
          </p>
          <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${assignmentPct}%` }}
            />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-medium text-slate-500 mb-1">Quizzes taken</h3>
          <p className="text-2xl font-bold text-slate-900">
            {quizzesTaken} / {quizzesTotal}
          </p>
          <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-500 transition-all"
              style={{ width: `${quizPct}%` }}
            />
          </div>
        </div>
      </div>

      {quizzesTaken > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Average quiz score</h3>
          <p className="text-3xl font-bold text-primary-600">{avgQuizScore}%</p>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="font-semibold text-slate-900 mb-4">Completion by category</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip formatter={(value: number, name: string) => [`${value}%`, name]} />
              <Bar dataKey="pct" fill="#0ea5e9" name="Completion %" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {pieData.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Progress overview</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                  label={({ name, value }) => `${name} ${value}%`}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
