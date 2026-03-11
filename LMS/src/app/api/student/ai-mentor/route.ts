import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { analyzeStudent, createRiskAlertIfNeeded, logMentorTip } from '@/lib/ai-mentor';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await requireRole(['STUDENT']);
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId') || undefined;

    const analysis = await analyzeStudent(session.userId, courseId ?? undefined);

    // Optionally create risk alert for instructors (e.g. only when risk is medium/high)
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId: session.userId, ...(courseId ? { courseId } : {}) },
      include: { course: true },
    });
    for (const e of enrollments) {
      const instructorId = e.course.instructorId;
      await createRiskAlertIfNeeded(session.userId, instructorId, e.courseId, analysis);
    }

    // Log tips for history
    for (const tip of analysis.tips.slice(0, 5)) {
      await logMentorTip(session.userId, courseId ?? null, tip);
    }

    return NextResponse.json(analysis);
  } catch (e) {
    if (e instanceof Error && (e.message === 'Unauthorized' || e.message === 'Forbidden')) {
      return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 403 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}
