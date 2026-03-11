import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { LandingPage } from '@/components/LandingPage';

export default async function Home() {
  try {
    const session = await getSession();
    if (session) {
      const redirectPath = session.role === 'ADMIN' ? '/admin' : session.role === 'INSTRUCTOR' ? '/instructor' : '/student';
      redirect(redirectPath);
    }
  } catch {
    // If session/auth fails (e.g. misconfiguration), still show landing
  }
  return <LandingPage />;
}
