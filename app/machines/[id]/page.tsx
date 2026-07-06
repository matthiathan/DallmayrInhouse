import React from 'react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { AppShell } from '@/components/layout/app-shell';
import { Machine360View } from '@/components/machines/machine-360-view';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MachineDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  return (
    <ProtectedRoute>
      <AppShell>
        <Machine360View machineId={resolvedParams.id} />
      </AppShell>
    </ProtectedRoute>
  );
}
