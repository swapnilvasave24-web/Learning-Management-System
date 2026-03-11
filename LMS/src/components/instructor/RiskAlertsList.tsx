'use client';

import { useState } from 'react';

type Alert = {
  id: string;
  message: string;
  riskLevel: string;
  read: boolean;
  createdAt: Date;
  student: { id: string; name: string; email: string };
};

export function RiskAlertsList({ alerts: initialAlerts }: { alerts: Alert[] }) {
  const [alerts, setAlerts] = useState(initialAlerts);

  async function markRead(alertId: string) {
    try {
      await fetch('/api/instructor/alerts/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertId }),
      });
      setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, read: true } : a)));
    } catch {}
  }

  if (alerts.length === 0) {
    return (
      <div className="card p-12 text-center text-slate-500">
        No risk alerts yet. Alerts are created when the AI Mentor identifies students who may be at risk (e.g. missed deadlines, low quiz scores).
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {alerts.map((a) => (
        <div
          key={a.id}
          className={`card p-6 transition-all duration-200 ${
            a.read ? 'opacity-90' : 'border-amber-200/80 bg-amber-50/30'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="font-semibold text-slate-900">{a.student.name}</span>
                <span className="text-sm text-slate-500">{a.student.email}</span>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    a.riskLevel === 'high' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {a.riskLevel}
                </span>
              </div>
              <p className="text-slate-700 text-sm leading-relaxed">{a.message}</p>
              <p className="text-xs text-slate-500 mt-2">{new Date(a.createdAt).toLocaleString()}</p>
            </div>
            {!a.read && (
              <button
                type="button"
                onClick={() => markRead(a.id)}
                className="shrink-0 text-sm font-medium text-primary-600 hover:underline"
              >
                Mark as read
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
