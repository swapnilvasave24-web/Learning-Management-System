'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

type Tab = 'login' | 'register';
type Role = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';

export function LandingPage() {
  const [tab, setTab] = useState<Tab>('login');
  const [role, setRole] = useState<Role>('STUDENT');
  const [dbReady, setDbReady] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setDbReady(d.db === true))
      .catch(() => setDbReady(false));
  }, []);

  const roleOptions: { value: Role; label: string }[] = [
    { value: 'STUDENT', label: 'Student' },
    { value: 'INSTRUCTOR', label: 'Instructor' },
    { value: 'ADMIN', label: 'Admin' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-primary-100/20 bg-gradient-mesh relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-300/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-300/15 rounded-full blur-3xl" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-primary-200/10 rounded-full blur-3xl animate-pulse-slow"></div>
      </div>
      
      {dbReady === false && (
        <div className="relative z-10 bg-gradient-to-r from-amber-100 to-amber-50 border-b border-amber-300/50 text-amber-900 px-4 py-3 text-center text-sm shadow-sm">
          <span className="font-semibold">⚠️ Database setup required:</span>{' '}
          <code className="bg-amber-200/80 px-2 py-0.5 rounded-md text-xs font-mono mx-1">npx prisma generate</code>
          <span className="mx-1">→</span>
          <code className="bg-amber-200/80 px-2 py-0.5 rounded-md text-xs font-mono mx-1">npx prisma db push</code>
          <span className="mx-1">→</span>
          <code className="bg-amber-200/80 px-2 py-0.5 rounded-md text-xs font-mono mx-1">npx prisma db seed</code>
        </div>
      )}
      <header className="relative z-10 border-b border-white/50 bg-white/80 backdrop-blur-xl sticky top-0 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent hover:from-primary-700 hover:to-primary-900 transition-all flex items-center gap-2.5 group">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary-500/30 group-hover:shadow-xl group-hover:shadow-primary-500/40 transition-all group-hover:scale-105">
              L
            </span>
            <span className="tracking-tight">LMS</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-slate-500 text-sm font-medium hidden sm:inline">Sign in as</span>
            <div className="flex rounded-xl border border-slate-200/80 p-1.5 bg-gradient-to-br from-slate-50 to-slate-100/80 shadow-inner-lg">
              {roleOptions.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRole(value)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
                    role === value
                      ? 'bg-gradient-to-br from-white to-white/95 text-primary-600 shadow-lg shadow-primary-500/10 scale-105'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-md">
          {/* Welcome heading */}
          <div className="text-center mb-8 animate-slide-up">
            <h1 className="text-4xl font-bold gradient-text mb-3">Welcome Back</h1>
            <p className="text-slate-600">Access your learning journey</p>
          </div>
          
          <div className="rounded-3xl border border-white/50 bg-white/95 backdrop-blur-xl shadow-2xl p-8 sm:p-10 animate-scale-in">
            <div className="flex gap-1.5 mb-8 p-1.5 rounded-xl bg-gradient-to-br from-slate-100 to-slate-50 shadow-inner-lg">
              <button
                type="button"
                onClick={() => setTab('login')}
                className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all duration-300 ${
                  tab === 'login'
                    ? 'bg-gradient-to-br from-white to-white/95 text-primary-600 shadow-xl shadow-primary-500/10 scale-105'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-white/60'
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => setTab('register')}
                className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all duration-300 ${
                  tab === 'register'
                    ? 'bg-gradient-to-br from-white to-white/95 text-primary-600 shadow-xl shadow-primary-500/10 scale-105'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-white/60'
                }`}
              >
                Register
              </button>
            </div>

            {tab === 'login' ? (
              <LoginForm role={role} />
            ) : (
              <RegisterForm role={role} />
            )}
          </div>

          <div className="mt-8 text-center animate-fade-in" style={{animationDelay: '0.2s'}}>
            <div className="inline-block px-6 py-3 rounded-2xl bg-white/60 backdrop-blur-sm border border-white/50 shadow-lg">
              <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
                {role === 'STUDENT'
                  ? '📚 Browse courses, watch lectures, submit assignments, and take quizzes.'
                  : role === 'INSTRUCTOR'
                  ? '👨‍🏫 Create courses, add content, and monitor student progress.'
                  : '⚙️ Manage users, courses, and view system-wide risk alerts.'}
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/50 bg-white/60 backdrop-blur-md py-6 text-center text-sm text-slate-500">
        <div className="max-w-6xl mx-auto px-4">
          <p className="font-medium">🎓 Learning Management System</p>
          <p className="text-xs mt-1 text-slate-400">Secure, role-based learning platform</p>
        </div>
      </footer>
    </div>
  );
}
