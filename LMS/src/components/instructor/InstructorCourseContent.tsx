'use client';

import { useSearchParams } from 'next/navigation';
import { InstructorLectures } from './InstructorLectures';
import { InstructorAssignments } from './InstructorAssignments';
import { InstructorNotes } from './InstructorNotes';
import { InstructorQuizzes } from './InstructorQuizzes';
import { InstructorAnnouncements } from './InstructorAnnouncements';
import { InstructorStudents } from './InstructorStudents';
import type { Course, Lecture, Assignment, Note, Quiz, Announcement, Enrollment, AssignmentSubmission, QuizAttempt, LectureProgress } from '@prisma/client';

type CourseWithRelations = Course & {
  lectures: Lecture[];
  assignments: Assignment[];
  notes: Note[];
  quizzes: (Quiz & { _count?: { questions: number } })[];
  announcements: Announcement[];
  enrollments: (Enrollment & { student: { id: string; name: string; email: string } })[];
};

type SubmissionWithRelations = AssignmentSubmission & {
  assignment: Assignment;
  student: { id: string; name: string; email: string };
};

type QuizAttemptWithRelations = QuizAttempt & {
  quiz: Quiz;
  student: { id: string; name: string; email: string };
};

type LectureProgressWithRelations = LectureProgress & {
  lecture: Lecture;
  student: { id: string; name: string };
};

interface InstructorCourseContentProps {
  courseId: string;
  course: CourseWithRelations;
  submissions: SubmissionWithRelations[];
  quizAttempts: QuizAttemptWithRelations[];
  lectureProgress: LectureProgressWithRelations[];
}

export function InstructorCourseContent(props: InstructorCourseContentProps) {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') || 'lectures';

  switch (tab) {
    case 'lectures':
      return <InstructorLectures courseId={props.courseId} lectures={props.course.lectures} />;
    case 'assignments':
      return (
        <InstructorAssignments
          courseId={props.courseId}
          assignments={props.course.assignments}
          submissions={props.submissions}
        />
      );
    case 'notes':
      return <InstructorNotes courseId={props.courseId} notes={props.course.notes} />;
    case 'quizzes':
      return (
        <InstructorQuizzes
          courseId={props.courseId}
          quizzes={props.course.quizzes}
          quizAttempts={props.quizAttempts}
        />
      );
    case 'announcements':
      return (
        <InstructorAnnouncements courseId={props.courseId} announcements={props.course.announcements} />
      );
    case 'students':
      return (
        <InstructorStudents
          enrollments={props.course.enrollments}
          submissions={props.submissions}
          quizAttempts={props.quizAttempts}
          lectureProgress={props.lectureProgress}
          lectures={props.course.lectures}
          assignments={props.course.assignments}
          quizzes={props.course.quizzes}
        />
      );
    default:
      return <InstructorLectures courseId={props.courseId} lectures={props.course.lectures} />;
  }
}
