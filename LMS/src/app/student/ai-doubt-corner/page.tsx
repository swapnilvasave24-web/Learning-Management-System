import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AIDoubtCornerClient } from '@/components/student/AIDoubtCornerClient';

export default async function AIDoubtCornerPage() {
  const session = await getSession();
  if (!session || session.role !== 'STUDENT') redirect('/');

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="page-title mb-2">AI Doubt Corner</h1>
      <p className="page-subtitle mb-6">
        Your academic assistant. Ask questions on any subject — math, science, history, programming, languages, and more. Get accurate, well-structured answers and study help, like a conversational tutor.
      </p>
      <AIDoubtCornerClient />
    </div>
  );
}
