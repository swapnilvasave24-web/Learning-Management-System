import { prisma } from '@/lib/db';
import { AdminUsersTable } from '@/components/admin/AdminUsersTable';
import Link from 'next/link';

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      _count: {
        select: {
          coursesCreated: true,
          enrollments: true,
        },
      },
    },
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">Manage students, instructors, and admins.</p>
        </div>
        <Link href="/admin/users/new" className="btn-primary">
          Add user
        </Link>
      </div>
      <AdminUsersTable users={users} />
    </div>
  );
}
