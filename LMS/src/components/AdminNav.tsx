'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { SessionPayload } from '@/lib/auth';

export function AdminNav({ user }: { user: SessionPayload }) {
  const pathname = usePathname();

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  }

  const links = [
    { href: '/admin', label: 'Dashboard' },
    { href: '/admin/users', label: 'Users' },
    { href: '/admin/courses', label: 'Courses' },
    { href: '/admin/alerts', label: 'Risk Alerts' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-white/50 bg-white/90 backdrop-blur-xl shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
        <Link href="/admin" className="text-lg font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent flex items-center gap-2.5 mr-6 group">
          <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary-500/30 group-hover:shadow-xl group-hover:shadow-primary-500/40 transition-all duration-300 group-hover:scale-105 group-hover:rotate-3">
            L
          </span>
          <span className="hidden sm:inline tracking-tight">LMS Admin</span>
        </Link>
        <nav className="flex items-center gap-1.5">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 relative overflow-hidden group ${
                pathname === href
                  ? 'bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-lg shadow-primary-500/25'
                  : 'text-slate-600 hover:text-primary-600 hover:bg-primary-50/80'
              }`}
            >
              {pathname === href && (
                <span className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></span>
              )}
              <span className="relative z-10">{label}</span>
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100/80 border border-slate-200/50">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-sm text-slate-700 font-semibold">{user.name}</span>
          </div>
          <span className="px-3 py-1.5 text-xs font-bold text-primary-700 bg-gradient-to-br from-primary-100 to-primary-200/80 rounded-lg border border-primary-300/50 shadow-sm">ADMIN</span>
          <button
            type="button"
            onClick={logout}
            className="text-sm font-semibold text-slate-600 hover:text-rose-600 px-3 py-2 rounded-lg hover:bg-rose-50 transition-all duration-200"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
