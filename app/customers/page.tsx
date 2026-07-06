import { ProtectedRoute } from '@/components/auth/protected-route';
import { AppShell } from '@/components/layout/app-shell';
import { CustomerList } from '@/components/customers/customer-list';

export default function CustomersPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <h1 className="text-2xl font-bold mb-4">Customers</h1>
        <CustomerList />
      </AppShell>
    </ProtectedRoute>
  );
}
