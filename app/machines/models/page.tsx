'use client';

import React from 'react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { AppShell } from '@/components/layout/app-shell';
import { ModelList } from '@/components/machines/model-list';

export default function ModelsPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <ModelList />
      </AppShell>
    </ProtectedRoute>
  );
}
