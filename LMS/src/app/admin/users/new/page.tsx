import { AdminNewUserForm } from '@/components/admin/AdminNewUserForm';

export default function AdminNewUserPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="page-title mb-2">Add user</h1>
      <p className="page-subtitle mb-6">Create a new student, instructor, or admin account.</p>
      <AdminNewUserForm />
    </div>
  );
}
