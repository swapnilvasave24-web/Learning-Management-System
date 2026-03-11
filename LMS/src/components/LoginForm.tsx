'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Role } from '@/lib/auth';

export function LoginForm({ role }: { role: Role }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed');
        return;
      }
      router.push(data.redirect);
      router.refresh();
    } catch {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl bg-gradient-to-r from-red-50 to-rose-50 border border-red-200/80 text-red-700 text-sm px-4 py-3.5 flex items-start gap-3 animate-scale-in shadow-sm">
          <span className="text-lg shrink-0">⚠️</span>
          <span>{error}</span>
        </div>
      )}
      <div className="space-y-2">
        <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700">
          Email Address
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">✉️</span>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="input-base pl-12 focus:shadow-glow transition-all"
            placeholder="you@example.com"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700">
          Password
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔒</span>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="input-base pl-12 focus:shadow-glow transition-all"
            placeholder="••••••••"
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full py-3.5 text-base font-bold"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="animate-spin">⏳</span>
            Signing in...
          </span>
        ) : (
          'Log in'
        )}
      </button>
    </form>
  );
}
