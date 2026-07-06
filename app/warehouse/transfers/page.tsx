import React from 'react';
import { WarehouseDashboard } from '@/components/warehouse/warehouse-dashboard';
import { ArrowRightLeft } from 'lucide-react';

export const metadata = {
  title: 'Inter-Warehouse Transfers | Dallmayr ERP',
  description: 'Manage stock shipments between distribution centers and field technician vehicles.',
};

export default function TransfersPage() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-black tracking-tight text-gray-900 flex items-center gap-2.5">
          <ArrowRightLeft className="h-7 w-7 text-yellow-600" />
          Inter-Warehouse & Van Stock Transfers
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Requisition, dispatch, and confirm receipt of spares, coffee beans, and consumables across branch depots.
        </p>
      </div>

      <WarehouseDashboard defaultTab="transfers" />
    </div>
  );
}
