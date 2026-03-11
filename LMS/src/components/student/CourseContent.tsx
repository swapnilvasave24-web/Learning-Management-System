'use client';

import { useSearchParams } from 'next/navigation';
import { LecturesSection } from './LecturesSection';
import { AssignmentsSection } from './AssignmentsSection';
import { NotesSection } from './NotesSection';
import { QuizzesSection } from './QuizzesSection';
import { ProgressSection } from './ProgressSection';
import { AnnouncementsSection } from './AnnouncementsSection';
import type { Lecture, Assignment, Note, Quiz, Announcement } from '@prisma/client';
import type { QuizQuestion } from '@prisma/client';

type LectureWithProgress = Lecture & { progress?: { completed: boolean } };
type AssignmentWithSubmission = Assignment & { submission?: { fileUrl: string; submittedAt: Date; score?: number } };
type QuizWithAttempt = Quiz & { _count?: { questions: number }; attempt?: { score: number; maxScore: number } };

interface CourseContentProps {
  courseId: string;
  lectures: Lecture[];
  assignments: Assignment[];
  notes: Note[];
  quizzes: (Quiz & { _count?: { questions: number } })[];
  announcements: Announcement[];
  progressByLecture: Record<string, { completed: boolean }>;
  submissionsByAssignment: Record<string, { fileUrl: string; submittedAt: Date; score?: number }>;
  quizAttemptsByQuiz: Record<string, { score: number; maxScore: number }>;
  studentId: string;
}

export function CourseContent(props: CourseContentProps) {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') || 'lectures';

  const lectures: LectureWithProgress[] = props.lectures.map((l) => ({
    ...l,
    progress: props.progressByLecture[l.id],
  }));

  const assignments: AssignmentWithSubmission[] = props.assignments.map((a) => ({
    ...a,
    submission: props.submissionsByAssignment[a.id],
  }));

  const quizzes: QuizWithAttempt[] = props.quizzes.map((q) => ({
    ...q,
    attempt: props.quizAttemptsByQuiz[q.id],
  }));

  switch (tab) {
    case 'lectures':
      return <LecturesSection courseId={props.courseId} lectures={lectures} studentId={props.studentId} />;
    case 'assignments':
      return <AssignmentsSection courseId={props.courseId} assignments={assignments} studentId={props.studentId} />;
    case 'notes':
      return <NotesSection notes={props.notes} />;
    case 'quizzes':
      return <QuizzesSection courseId={props.courseId} quizzes={quizzes} studentId={props.studentId} />;
    case 'progress':
      return (
        <ProgressSection
          lectures={lectures}
          assignments={assignments}
          quizzes={quizzes}
        />
      );
    case 'announcements':
      return <AnnouncementsSection announcements={props.announcements} />;
    default:
      return <LecturesSection courseId={props.courseId} lectures={lectures} studentId={props.studentId} />;
  }
}
