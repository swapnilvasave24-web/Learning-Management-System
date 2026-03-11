'use client';

import type { Lecture, Assignment, Quiz } from '@prisma/client';
import type { Enrollment, AssignmentSubmission, QuizAttempt, LectureProgress } from '@prisma/client';

type EnrollmentWithStudent = Enrollment & { student: { id: string; name: string; email: string } };
type SubmissionWithAssignment = AssignmentSubmission & { assignment: Assignment };
type QuizAttemptWithQuiz = QuizAttempt & { quiz: Quiz };
type LectureProgressWithLecture = LectureProgress & { lecture: Lecture };

export function InstructorStudents({
  enrollments,
  submissions,
  quizAttempts,
  lectureProgress,
  lectures,
  assignments,
  quizzes,
}: {
  enrollments: EnrollmentWithStudent[];
  submissions: (AssignmentSubmission & { assignment: Assignment; student: { id: string; name: string; email: string } })[];
  quizAttempts: (QuizAttemptWithQuiz & { student: { id: string; name: string; email: string } })[];
  lectureProgress: (LectureProgressWithLecture & { student: { id: string; name: string } })[];
  lectures: Lecture[];
  assignments: Assignment[];
  quizzes: Quiz[];
}) {
  const totalLectures = lectures.length;
  const totalAssignments = assignments.length;
  const totalQuizzes = quizzes.length;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900">Enrolled students & progress</h2>
      {enrollments.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          No students enrolled yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse rounded-xl border border-slate-200 bg-white overflow-hidden">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left p-4 font-medium text-slate-700">Student</th>
                <th className="text-left p-4 font-medium text-slate-700">Lectures</th>
                <th className="text-left p-4 font-medium text-slate-700">Assignments</th>
                <th className="text-left p-4 font-medium text-slate-700">Quizzes</th>
                <th className="text-left p-4 font-medium text-slate-700">Quiz avg %</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((e) => {
                const studentId = e.student.id;
                const completedLectures = lectureProgress.filter(
                  (p) => p.studentId === studentId && p.completed
                ).length;
                const submittedAssignments = submissions.filter((s) => s.studentId === studentId).length;
                const studentQuizAttempts = quizAttempts.filter((a) => a.studentId === studentId);
                const quizAvg =
                  studentQuizAttempts.length > 0
                    ? Math.round(
                        (studentQuizAttempts.reduce((sum, a) => sum + (a.score / a.maxScore) * 100, 0) /
                          studentQuizAttempts.length)
                      )
                    : null;

                return (
                  <tr key={e.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4">
                      <div>
                        <p className="font-medium text-slate-900">{e.student.name}</p>
                        <p className="text-sm text-slate-500">{e.student.email}</p>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600">
                      {completedLectures} / {totalLectures}
                    </td>
                    <td className="p-4 text-slate-600">
                      {submittedAssignments} / {totalAssignments}
                    </td>
                    <td className="p-4 text-slate-600">
                      {studentQuizAttempts.length} / {totalQuizzes} taken
                    </td>
                    <td className="p-4 text-slate-600">
                      {quizAvg != null ? `${quizAvg}%` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
