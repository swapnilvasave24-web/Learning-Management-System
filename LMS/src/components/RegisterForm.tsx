'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Role } from '@/lib/auth';

export function RegisterForm({ role }: { role: Role }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed');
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
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl bg-gradient-to-r from-red-50 to-rose-50 border border-red-200/80 text-red-700 text-sm px-4 py-3.5 flex items-start gap-3 animate-scale-in shadow-sm">
          <span className="text-lg shrink-0">⚠️</span>
          <span>{error}</span>
        </div>
      )}
      <div className="space-y-2">
        <label htmlFor="reg-name" className="block text-sm font-semibold text-slate-700">
          Full Name
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">👤</span>
          <input
            id="reg-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="input-base pl-12 focus:shadow-glow transition-all"
            placeholder="Jane Doe"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label htmlFor="reg-email" className="block text-sm font-semibold text-slate-700">
          Email Address
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">✉️</span>
          <input
            id="reg-email"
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
        <label htmlFor="reg-password" className="block text-sm font-semibold text-slate-700">
          Password
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔒</span>
          <input
            id="reg-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="input-base pl-12 focus:shadow-glow transition-all"
            placeholder="••••••••"
          />
        </div>
        <p className="text-xs text-slate-500 mt-1">Minimum 6 characters</p>
      </div>
      <div className="space-y-2">
        <label htmlFor="reg-confirm" className="block text-sm font-semibold text-slate-700">
          Confirm Password
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔑</span>
          <input
            id="reg-confirm"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            className="input-base pl-12 focus:shadow-glow transition-all"
            placeholder="••••••••"
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full py-3.5 text-base font-bold mt-6"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="animate-spin">⏳</span>
            Creating account...
          </span>
        ) : (
          'Create Account'
        )}
      </button>
    </form>
  );
}
