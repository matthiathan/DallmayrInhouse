import React from 'react';
import { WarehouseDashboard } from '@/components/warehouse/warehouse-dashboard';
import { ClipboardCheck } from 'lucide-react';

export const metadata = {
  title: 'Physical Stocktakes & Audits | Dallmayr ERP',
  description: 'Physical cycle count audits, variance tracking, and inventory reconciliations.',
};

export default function StocktakesPage() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-black tracking-tight text-gray-900 flex items-center gap-2.5">
          <ClipboardCheck className="h-7 w-7 text-yellow-600" />
          Physical Stocktakes & Cycle Count Audits
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Conduct cycle counts, reconcile physical vs. ERP system inventory, and log variance write-off justifications.
        </p>
      </div>

      <WarehouseDashboard defaultTab="stocktakes" />
    </div>
  );
}
