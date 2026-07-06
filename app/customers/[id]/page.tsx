import React from 'react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { AppShell } from '@/components/layout/app-shell';
import { Customer360View } from '@/components/customers/customer-360-view';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CustomerDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  return (
    <ProtectedRoute>
      <AppShell>
        <Customer360View customerId={resolvedParams.id} />
      </AppShell>
    </ProtectedRoute>
  );
}
