import React from 'react';
import { WarehouseDashboard } from '@/components/warehouse/warehouse-dashboard';
import { Package } from 'lucide-react';

export const metadata = {
  title: 'Warehouse & Spares Inventory | Dallmayr ERP',
  description: 'Multi-warehouse stock control, coffee bean tracking, technician van stocks, and inter-depot transfers.',
};

export default function WarehousePage() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-black tracking-tight text-gray-900 flex items-center gap-2.5">
          <Package className="h-7 w-7 text-yellow-600" />
          Warehouse & Spares Inventory Control
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Real-time visibility across national distribution depots, field technician mobile van stocks, and quarantine bays.
        </p>
      </div>

      <WarehouseDashboard defaultTab="stock" />
    </div>
  );
}
