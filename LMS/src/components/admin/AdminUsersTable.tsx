'use client';

import { useState } from 'react';
import type { Role } from '@/lib/auth';

type UserRow = {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: Date;
  _count: { coursesCreated: number; enrollments: number };
};

export function AdminUsersTable({ users }: { users: UserRow[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [role, setRole] = useState<Role>('STUDENT');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function updateRole(userId: string, newRole: Role) {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/users/' + userId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        setEditingId(null);
        window.location.reload();
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteUser(userId: string) {
    if (!confirm('Delete this user? This will remove all their courses, enrollments, and submissions.')) return;
    setDeleting(userId);
    try {
      const res = await fetch('/api/admin/users/' + userId, { method: 'DELETE' });
      if (res.ok) window.location.reload();
    } finally {
      setDeleting(null);
    }
  }

  const roleBadge = (r: string) => {
    const colors =
      r === 'ADMIN'
        ? 'bg-violet-100 text-violet-800'
        : r === 'INSTRUCTOR'
        ? 'bg-primary-100 text-primary-800'
        : 'bg-slate-100 text-slate-700';
    return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${colors}`}>{r}</span>;
  };

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80">
              <th className="text-left p-4 font-semibold text-slate-700 text-sm">Name</th>
              <th className="text-left p-4 font-semibold text-slate-700 text-sm">Email</th>
              <th className="text-left p-4 font-semibold text-slate-700 text-sm">Role</th>
              <th className="text-left p-4 font-semibold text-slate-700 text-sm">Courses / Enrollments</th>
              <th className="text-left p-4 font-semibold text-slate-700 text-sm">Joined</th>
              <th className="text-right p-4 font-semibold text-slate-700 text-sm">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 transition-colors">
                <td className="p-4 font-medium text-slate-900">{u.name}</td>
                <td className="p-4 text-slate-600 text-sm">{u.email}</td>
                <td className="p-4">
                  {editingId === u.id ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as Role)}
                        className="input-base py-1.5 px-3 text-sm max-w-[120px]"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="INSTRUCTOR">INSTRUCTOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => updateRole(u.id, role)}
                        disabled={saving}
                        className="text-sm font-medium text-primary-600 hover:underline disabled:opacity-50"
                      >
                        Save
                      </button>
                      <button type="button" onClick={() => setEditingId(null)} className="text-sm text-slate-500 hover:underline">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      {roleBadge(u.role)}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(u.id);
                          setRole((u.role || 'STUDENT') as Role);
                        }}
                        className="text-xs font-medium text-primary-600 hover:underline"
                      >
                        Edit
                      </button>
                    </span>
                  )}
                </td>
                <td className="p-4 text-slate-600 text-sm">
                  {u.role === 'INSTRUCTOR' ? u._count.coursesCreated : '—'} / {u.role === 'STUDENT' ? u._count.enrollments : '—'}
                </td>
                <td className="p-4 text-slate-500 text-sm">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => deleteUser(u.id)}
                    disabled={deleting === u.id}
                    className="text-sm font-medium text-rose-600 hover:underline disabled:opacity-50"
                  >
                    {deleting === u.id ? 'Deleting…' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {users.length === 0 && (
        <div className="p-12 text-center text-slate-500">No users yet.</div>
      )}
    </div>
  );
}
