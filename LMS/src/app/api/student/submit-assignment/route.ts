import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const SUBMISSIONS_DIR = path.join(UPLOAD_DIR, 'submissions');

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(['STUDENT']);
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const assignmentId = formData.get('assignmentId') as string | null;
    const courseId = formData.get('courseId') as string | null;

    if (!file || !assignmentId || !courseId) {
      return NextResponse.json({ error: 'Missing file, assignmentId, or courseId' }, { status: 400 });
    }

    const assignment = await prisma.assignment.findFirst({
      where: { id: assignmentId, courseId },
    });
    if (!assignment) return NextResponse.json({ error: 'Assignment not found' }, { status: 404 });

    if (new Date(assignment.dueDate) < new Date()) {
      return NextResponse.json({ error: 'Assignment deadline has passed. Submissions are closed.' }, { status: 400 });
    }

    const enrollment = await prisma.enrollment.findUnique({
      where: { studentId_courseId: { studentId: session.userId, courseId } },
    });
    if (!enrollment) return NextResponse.json({ error: 'Not enrolled' }, { status: 403 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = path.extname(file.name) || '.bin';
    const filename = `${assignmentId}-${session.userId}-${uuidv4()}${ext}`;
    const dir = path.join(process.cwd(), SUBMISSIONS_DIR);
    await mkdir(dir, { recursive: true });
    const filePath = path.join(dir, filename);
    await writeFile(filePath, buffer);
    const fileUrl = `/api/uploads/submissions/${filename}`;

    await prisma.assignmentSubmission.upsert({
      where: { assignmentId_studentId: { assignmentId, studentId: session.userId } },
      create: { assignmentId, studentId: session.userId, fileUrl },
      update: { fileUrl },
    });

    return NextResponse.json({ ok: true, fileUrl });
  } catch (e) {
    if (e instanceof Error && (e.message === 'Unauthorized' || e.message === 'Forbidden')) {
      return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 403 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
