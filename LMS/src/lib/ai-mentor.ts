import { prisma } from './db';

export type MentorTip = {
  type: 'tip' | 'improvement' | 'warning';
  title: string;
  content: string;
};

export type RiskLevel = 'low' | 'medium' | 'high';

export type MentorAnalysis = {
  tips: MentorTip[];
  riskLevel: RiskLevel;
  riskScore: number; // 0-100, higher = more at risk
  summary: string;
};

export async function analyzeStudent(studentId: string, courseId?: string): Promise<MentorAnalysis> {
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId, ...(courseId ? { courseId } : {}) },
    include: {
      course: {
        include: {
          lectures: true,
          assignments: true,
          quizzes: { include: { questions: true } },
        },
      },
    },
  });

  const tips: MentorTip[] = [];
  let totalRiskScore = 0;
  let factors = 0;

  for (const e of enrollments) {
    const course = e.course;
    const lectures = course.lectures;
    const assignments = course.assignments;
    const quizzes = course.quizzes;

    const progress = await prisma.lectureProgress.findMany({
      where: { studentId, lectureId: { in: lectures.map((l) => l.id) } },
    });
    const completedLectures = progress.filter((p) => p.completed).length;
    const lecturePct = lectures.length ? (completedLectures / lectures.length) * 100 : 100;

    const submissions = await prisma.assignmentSubmission.findMany({
      where: { studentId, assignmentId: { in: assignments.map((a) => a.id) } },
    });
    const submittedIds = new Set(submissions.map((s) => s.assignmentId));
    const now = new Date();
    const missedDeadlines = assignments.filter((a) => new Date(a.dueDate) < now && !submittedIds.has(a.id));
    const assignmentPct = assignments.length ? (submissions.length / assignments.length) * 100 : 100;

    const attempts = await prisma.quizAttempt.findMany({
      where: { studentId, quizId: { in: quizzes.map((q) => q.id) } },
    });
    const quizAvgPct =
      attempts.length > 0
        ? (attempts.reduce((sum, a) => sum + (a.score / a.maxScore) * 100, 0) / attempts.length)
        : null;

    // Risk factors
    if (lectures.length > 0) {
      factors++;
      if (lecturePct < 50) {
        totalRiskScore += 30;
        tips.push({
          type: 'warning',
          title: `Low lecture completion in ${course.title}`,
          content: `You've completed ${completedLectures} of ${lectures.length} lectures (${Math.round(lecturePct)}%). Watching all lectures improves quiz performance.`,
        });
      } else if (lecturePct < 100) {
        totalRiskScore += 10;
        tips.push({
          type: 'improvement',
          title: `Finish lectures in ${course.title}`,
          content: `${lectures.length - completedLectures} lecture(s) remaining. Completing them will help you do better on quizzes.`,
        });
      }
    }

    if (missedDeadlines.length > 0) {
      factors++;
      totalRiskScore += Math.min(25 * missedDeadlines.length, 40);
      tips.push({
        type: 'warning',
        title: `Missed assignment deadline(s) in ${course.title}`,
        content: `You missed ${missedDeadlines.length} assignment deadline(s). Submit future assignments before the due date to avoid losing points.`,
      });
    }

    if (assignments.length > 0 && submissions.length < assignments.length && missedDeadlines.length < assignments.length) {
      const pending = assignments.filter((a) => !submittedIds.has(a.id) && new Date(a.dueDate) >= now);
      if (pending.length > 0) {
        tips.push({
          type: 'tip',
          title: `Upcoming assignments in ${course.title}`,
          content: `You have ${pending.length} assignment(s) due soon. Plan your time to submit before the deadline.`,
        });
      }
    }

    if (quizAvgPct !== null) {
      factors++;
      if (quizAvgPct < 60) {
        totalRiskScore += 35;
        tips.push({
          type: 'warning',
          title: `Low quiz average in ${course.title}`,
          content: `Your average quiz score is ${Math.round(quizAvgPct)}%. Review the lecture notes and retake quizzes to improve.`,
        });
      } else if (quizAvgPct < 75) {
        totalRiskScore += 15;
        tips.push({
          type: 'improvement',
          title: `Improve quiz scores in ${course.title}`,
          content: `Your average is ${Math.round(quizAvgPct)}%. Review wrong answers and try the quizzes again.`,
        });
      } else if (attempts.length > 0) {
        tips.push({
          type: 'tip',
          title: `Good quiz performance in ${course.title}`,
          content: `Keep it up! Your average is ${Math.round(quizAvgPct)}%.`,
        });
      }
    } else if (quizzes.length > 0) {
      tips.push({
        type: 'tip',
        title: `Take quizzes in ${course.title}`,
        content: `You haven't attempted the quiz(zes) yet. Quizzes help reinforce what you've learned.`,
      });
    }
  }

  const riskScore = factors > 0 ? Math.min(100, Math.round(totalRiskScore)) : 0;
  const riskLevel: RiskLevel = riskScore >= 50 ? 'high' : riskScore >= 25 ? 'medium' : 'low';

  let summary = 'Your learning pattern looks good. Keep up the pace.';
  if (riskLevel === 'high') {
    summary = "We've identified several areas of concern: missed deadlines, low lecture completion, or low quiz scores. Consider reaching out to your instructor and focusing on one area at a time.";
  } else if (riskLevel === 'medium') {
    summary = 'There are a few areas to improve. Focus on completing lectures on time, submitting assignments before deadlines, and reviewing quiz material.';
  } else if (tips.length > 0) {
    summary = 'Follow the tips below to stay on track and improve your performance.';
  }

  return { tips, riskLevel, riskScore, summary };
}

export async function createRiskAlertIfNeeded(
  studentId: string,
  instructorId: string,
  courseId: string | null,
  analysis: MentorAnalysis
): Promise<void> {
  if (analysis.riskLevel === 'low') return;

  const recent = await prisma.riskAlert.findFirst({
    where: {
      studentId,
      instructorId,
      courseId: courseId ?? null,
      createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
  });
  if (recent) return;

  const message =
    analysis.riskLevel === 'high'
      ? `Student may be at risk: ${analysis.summary} Risk score: ${analysis.riskScore}. Consider early intervention.`
      : `Student shows moderate risk: ${analysis.summary} Risk score: ${analysis.riskScore}.`;

  await prisma.riskAlert.create({
    data: {
      studentId,
      instructorId,
      courseId,
      message,
      riskLevel: analysis.riskLevel,
    },
  });
}

export async function logMentorTip(studentId: string, courseId: string | null, tip: MentorTip): Promise<void> {
  await prisma.aIMentorLog.create({
    data: {
      studentId,
      courseId,
      type: tip.type,
      content: `${tip.title}: ${tip.content}`,
    },
  });
}
