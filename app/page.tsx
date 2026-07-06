import { ProtectedRoute } from '@/components/auth/protected-route';
import { AppShell } from '@/components/layout/app-shell';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p>Welcome to Dallmayr Operations ERP.</p>
      </AppShell>
    </ProtectedRoute>
  );
}
