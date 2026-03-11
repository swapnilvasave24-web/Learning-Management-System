import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const NOTES_DIR = path.join(UPLOAD_DIR, 'notes');

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(['INSTRUCTOR']);
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const courseId = formData.get('courseId') as string | null;
    const title = formData.get('title') as string | null;

    if (!file || !courseId || !title?.trim()) {
      return NextResponse.json({ error: 'file, courseId, and title required' }, { status: 400 });
    }

    const course = await prisma.course.findFirst({
      where: { id: courseId, instructorId: session.userId },
    });
    if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = path.extname(file.name) || '.bin';
    const filename = `${courseId}-${uuidv4()}${ext}`;
    const dir = path.join(process.cwd(), NOTES_DIR);
    await mkdir(dir, { recursive: true });
    const filePath = path.join(dir, filename);
    await writeFile(filePath, buffer);
    const fileUrl = `/api/uploads/notes/${filename}`;

    await prisma.note.create({
      data: { courseId, title: title.trim(), fileUrl },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Error && (e.message === 'Unauthorized' || e.message === 'Forbidden')) {
      return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 403 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
