'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { StockList } from '@/components/warehouse/stock-list';
import { WarehouseList } from '@/components/warehouse/warehouse-list';
import { TransferList } from '@/components/warehouse/transfer-list';
import { StocktakeList } from '@/components/warehouse/stocktake-list';
import { TransactionList } from '@/components/warehouse/transaction-list';
import { Package, Warehouse as WarehouseIcon, ArrowRightLeft, ClipboardCheck, History, Sliders } from 'lucide-react';

interface WarehouseDashboardProps {
  defaultTab?: 'stock' | 'warehouses' | 'transfers' | 'stocktakes' | 'transactions';
}

export function WarehouseDashboard({ defaultTab = 'stock' }: WarehouseDashboardProps) {
  const [activeTab, setActiveTab] = useState<'stock' | 'warehouses' | 'transfers' | 'stocktakes' | 'transactions'>(
    defaultTab
  );

  const tabs = [
    { id: 'stock', label: 'Stock SKUs & Inventory Levels', icon: Package, count: 'Multi-Depot' },
    { id: 'warehouses', label: 'Depots & Tech Van Stock', icon: WarehouseIcon, count: 'Active' },
    { id: 'transfers', label: 'Inter-Warehouse Transfers', icon: ArrowRightLeft, count: 'Shipments' },
    { id: 'stocktakes', label: 'Physical Cycle Counts', icon: ClipboardCheck, count: 'Audits' },
    { id: 'transactions', label: 'Audit Trail & Transactions', icon: History, count: 'Immutable' },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 bg-white px-2 pt-2 rounded-t-lg shadow-xs">
        <nav className="-mb-px flex flex-wrap gap-2 sm:gap-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`group inline-flex items-center gap-2 border-b-2 py-3.5 px-2 text-xs font-bold transition-all sm:text-sm ${
                  isActive
                    ? 'border-yellow-600 text-yellow-800'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                <Icon
                  className={`h-4 w-4 transition-colors ${
                    isActive ? 'text-yellow-600' : 'text-gray-400 group-hover:text-gray-600'
                  }`}
                />
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    isActive ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Active Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="mt-4"
      >
        {activeTab === 'stock' && <StockList />}
        {activeTab === 'warehouses' && <WarehouseList />}
        {activeTab === 'transfers' && <TransferList />}
        {activeTab === 'stocktakes' && <StocktakeList />}
        {activeTab === 'transactions' && <TransactionList />}
      </motion.div>
    </div>
  );
}
