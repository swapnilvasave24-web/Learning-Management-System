import Link from 'next/link';
import { prisma } from '@/lib/db';

export default async function AdminDashboard() {
  const [userCount, courseCount, enrollmentCount, alertCount] = await Promise.all([
    prisma.user.count(),
    prisma.course.count(),
    prisma.enrollment.count(),
    prisma.riskAlert.count({ where: { read: false } }),
  ]);

  const usersByRole = await prisma.user.groupBy({
    by: ['role'],
    _count: { id: true },
  });
  const studentCount = usersByRole.find((r) => r.role === 'STUDENT')?._count.id ?? 0;
  const instructorCount = usersByRole.find((r) => r.role === 'INSTRUCTOR')?._count.id ?? 0;
  const adminCount = usersByRole.find((r) => r.role === 'ADMIN')?._count.id ?? 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-primary-50/20">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8 animate-slide-up">
          <h1 className="text-3xl font-bold gradient-text mb-2">Admin Dashboard</h1>
          <p className="text-slate-600">Overview of users, courses, enrollments, and risk alerts</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <Link
            href="/admin/users"
            className="group relative animate-slide-up"
            style={{animationDelay: '0s'}}
          >
            <div className="card-hover p-6 h-full relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/0 to-primary-100/0 group-hover:from-blue-50/50 group-hover:to-primary-100/50 transition-all duration-500"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-500/30 group-hover:shadow-xl group-hover:shadow-blue-500/40 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 mb-4">
                  👥
                </div>
                <h2 className="text-sm font-semibold text-slate-500 mb-2">Total Users</h2>
                <p className="text-3xl font-bold gradient-text mb-3">{userCount}</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">{studentCount} students</span>
                  <span className="px-2 py-1 rounded-full bg-blue-100 text-blue-700 font-medium">{instructorCount} instructors</span>
                  <span className="px-2 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">{adminCount} admins</span>
                </div>
              </div>
            </div>
          </Link>
          
          <Link
            href="/admin/courses"
            className="group relative animate-slide-up"
            style={{animationDelay: '0.05s'}}
          >
            <div className="card-hover p-6 h-full relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-50/0 to-primary-100/0 group-hover:from-primary-50/50 group-hover:to-primary-100/50 transition-all duration-500"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-primary-500/30 group-hover:shadow-xl group-hover:shadow-primary-500/40 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 mb-4">
                  📚
                </div>
                <h2 className="text-sm font-semibold text-slate-500 mb-2">Total Courses</h2>
                <p className="text-3xl font-bold gradient-text">{courseCount}</p>
              </div>
            </div>
          </Link>
          
          <div className="card-premium p-6 animate-slide-up" style={{animationDelay: '0.1s'}}>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-emerald-500/30 mb-4">
              ✅
            </div>
            <h2 className="text-sm font-semibold text-slate-500 mb-2">Enrollments</h2>
            <p className="text-3xl font-bold gradient-text">{enrollmentCount}</p>
          </div>
          
          <Link
            href="/admin/alerts"
            className="group relative animate-slide-up"
            style={{animationDelay: '0.15s'}}
          >
            <div className="card-hover p-6 h-full relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-50/0 to-rose-100/0 group-hover:from-amber-50/50 group-hover:to-rose-100/50 transition-all duration-500"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-rose-600 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-amber-500/30 group-hover:shadow-xl group-hover:shadow-amber-500/40 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 mb-4">
                  ⚠️
                </div>
                <h2 className="text-sm font-semibold text-slate-500 mb-2">Unread Alerts</h2>
                <p className="text-3xl font-bold gradient-text">{alertCount}</p>
                {alertCount > 0 && (
                  <span className="inline-block mt-2 px-2 py-1 text-xs font-bold text-rose-700 bg-rose-100 rounded-full animate-pulse">
                    Requires attention
                  </span>
                )}
              </div>
            </div>
          </Link>
        </div>

        <div className="card-premium p-8 animate-slide-up" style={{animationDelay: '0.2s'}}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
              <span className="text-xl">⚡</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">Quick Actions</h2>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/admin/users" className="btn-primary flex items-center gap-2">
              <span>👥</span>
              Manage Users
            </Link>
            <Link href="/admin/courses" className="btn-secondary flex items-center gap-2">
              <span>📚</span>
              View All Courses
            </Link>
            <Link href="/admin/alerts" className="btn-secondary flex items-center gap-2">
              <span>⚠️</span>
              Risk Alerts
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
