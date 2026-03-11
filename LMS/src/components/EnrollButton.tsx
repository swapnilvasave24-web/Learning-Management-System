'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function EnrollButton({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function enroll() {
    setLoading(true);
    try {
      const res = await fetch(`/api/student/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId }),
      });
      if (res.ok) {
        router.push(`/student/courses/${courseId}`);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={enroll}
        disabled={loading}
        className="btn-primary"
      >
        {loading ? 'Enrolling…' : 'Enroll in this course'}
      </button>
      <Link href="/student" className="btn-secondary">
        Back to courses
      </Link>
    </div>
  );
}
