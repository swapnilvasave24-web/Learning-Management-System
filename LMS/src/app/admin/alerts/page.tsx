import { prisma } from '@/lib/db';
import { AdminAlertsList } from '@/components/admin/AdminAlertsList';

export default async function AdminAlertsPage() {
  const alerts = await prisma.riskAlert.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      student: { select: { id: true, name: true, email: true } },
    },
    take: 100,
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="page-title mb-2">Risk Alerts</h1>
      <p className="page-subtitle mb-6">System-wide risk alerts from the AI Academic Mentor (all instructors).</p>
      <AdminAlertsList alerts={alerts} />
    </div>
  );
}
