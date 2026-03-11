import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { RiskAlertsList } from '@/components/instructor/RiskAlertsList';

export default async function InstructorAlertsPage() {
  const session = await getSession();
  if (!session || session.role !== 'INSTRUCTOR') redirect('/');

  const alerts = await prisma.riskAlert.findMany({
    where: { instructorId: session.userId },
    include: {
      student: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="page-title mb-2">Risk Alerts</h1>
      <p className="page-subtitle mb-6">
        Early alerts from the AI Academic Mentor about students who may need support. Review and intervene when appropriate.
      </p>
      <RiskAlertsList alerts={alerts} />
    </div>
  );
}
