import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminNav } from '@/components/AdminNav';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') redirect('/');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AdminNav user={session} />
      <main className="flex-1">{children}</main>
    </div>
  );
}
