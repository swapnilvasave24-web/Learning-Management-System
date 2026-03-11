import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { InstructorNav } from '@/components/InstructorNav';

export default async function InstructorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || (session.role !== 'INSTRUCTOR' && session.role !== 'ADMIN')) redirect('/');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <InstructorNav user={session} />
      <main className="flex-1">{children}</main>
    </div>
  );
}
