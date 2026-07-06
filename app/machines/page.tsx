'use client';

import React from 'react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { AppShell } from '@/components/layout/app-shell';
import { MachineList } from '@/components/machines/machine-list';

export default function MachinesPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <MachineList />
      </AppShell>
    </ProtectedRoute>
  );
}
