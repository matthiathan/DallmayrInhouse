'use client';

import React, { useState } from 'react';
import { useStockTransactions, useWarehouses, useStockItems } from '@/hooks/use-warehouse';
import { TransactionType } from '@/types/warehouse';
import {
  History,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Building2,
  FileText,
  User,
  Calendar,
  DollarSign,
  Package,
} from 'lucide-react';

export function TransactionList() {
  const [warehouseFilter, setWarehouseFilter] = useState('all');
  const [skuFilter, setSkuFilter] = useState('all');

  const { data: transactions = [], isLoading, refetch } = useStockTransactions({
    warehouse_id: warehouseFilter,
    stock_item_id: skuFilter !== 'all' ? skuFilter : undefined,
  });
  const { data: warehouses = [] } = useWarehouses();
  const { data: stockItems = [] } = useStockItems();

  const getTxTypeBadge = (type: TransactionType, change: number) => {
    switch (type) {
      case 'goods_receipt':
        return { label: 'Goods Receipt (+In)', color: 'bg-green-100 text-green-800 border-green-300 font-bold', icon: ArrowDownLeft };
      case 'job_issue':
        return { label: 'Job Issue (-Out)', color: 'bg-blue-100 text-blue-800 border-blue-300 font-bold', icon: ArrowUpRight };
      case 'stock_transfer_out':
        return { label: 'Transfer Out (-Out)', color: 'bg-amber-100 text-amber-800 border-amber-300', icon: ArrowUpRight };
      case 'stock_transfer_in':
        return { label: 'Transfer In (+In)', color: 'bg-green-100 text-green-800 border-green-300', icon: ArrowDownLeft };
      case 'stocktake_adj':
        return {
          label: `Stocktake Adj (${change >= 0 ? '+' : ''}${change})`,
          color: change >= 0 ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-red-100 text-red-800 border-red-300',
          icon: History,
        };
      case 'customer_return':
        return { label: 'Customer Return (+In)', color: 'bg-purple-100 text-purple-800 border-purple-300', icon: ArrowDownLeft };
      case 'scrapped':
        return { label: 'Scrapped (-Out)', color: 'bg-red-100 text-red-800 border-red-300 font-bold', icon: ArrowUpRight };
      default:
        return { label: (type as string).replace('_', ' '), color: 'bg-gray-100 text-gray-800 border-gray-300', icon: History };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-gray-900 flex items-center gap-2">
            <History className="h-5 w-5 text-yellow-600" />
            Inventory Audit Trail & Stock Transactions
          </h2>
          <p className="text-xs text-gray-500">
            Immutable log of all stock movements: purchase orders received, technician van dispatches, job issues, and adjustments.
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-gray-400" />
            <select
              value={warehouseFilter}
              onChange={(e) => setWarehouseFilter(e.target.value)}
              className="rounded border border-gray-300 p-1.5 text-xs font-semibold text-gray-700 focus:border-yellow-600 focus:outline-none"
            >
              <option value="all">All Warehouses & Van Stocks</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.code})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <Package className="h-4 w-4 text-gray-400" />
            <select
              value={skuFilter}
              onChange={(e) => setSkuFilter(e.target.value)}
              className="rounded border border-gray-300 p-1.5 text-xs font-mono font-semibold text-gray-700 focus:border-yellow-600 focus:outline-none max-w-[240px]"
            >
              <option value="all">All Stock SKUs</option>
              {stockItems.map((i) => (
                <option key={i.id} value={i.id}>
                  [{i.sku}] {i.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={() => refetch()}
          className="rounded border border-gray-300 bg-gray-50 p-1.5 text-gray-600 hover:bg-gray-100 flex items-center gap-1.5 text-xs font-bold"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Audit Log
        </button>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="rounded-lg bg-white p-12 text-center text-gray-500 shadow-sm">Loading audit transactions...</div>
      ) : transactions.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white p-16 text-center">
          <History className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <h3 className="text-base font-bold text-gray-900">No inventory transactions logged</h3>
          <p className="mt-1 text-xs text-gray-500">Stock movements will appear here automatically when receipts or dispatches are posted.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200 text-xs">
            <thead className="bg-gray-50 text-[10px] font-extrabold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-4 py-3.5 text-left">Date & Time</th>
                <th className="px-4 py-3.5 text-left">Transaction Type</th>
                <th className="px-4 py-3.5 text-left">Stock SKU & Item Title</th>
                <th className="px-4 py-3.5 text-left">Warehouse / Location</th>
                <th className="px-4 py-3.5 text-right">Qty Change</th>
                <th className="px-4 py-3.5 text-right">Unit Cost</th>
                <th className="px-4 py-3.5 text-left">Reference / Notes</th>
                <th className="px-4 py-3.5 text-left">Operator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white font-sans">
              {transactions.map((tx) => {
                const badge = getTxTypeBadge(tx.transaction_type, tx.quantity_change);
                const Icon = badge.icon;
                const isPositive = tx.quantity_change > 0;

                return (
                  <tr key={tx.id} className="hover:bg-yellow-50/20 transition">
                    <td className="px-4 py-3 whitespace-nowrap text-gray-500 font-mono text-[11px]">
                      {new Date(tx.transaction_date).toLocaleString()}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${badge.color}`}>
                        <Icon className="h-3 w-3" />
                        {badge.label}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="font-mono font-bold text-yellow-800 text-xs">{tx.stock_item?.sku || 'SKU'}</div>
                      <div className="font-semibold text-gray-900 leading-tight">{tx.stock_item?.name || 'Stock Item'}</div>
                    </td>

                    <td className="px-4 py-3">
                      <span className="font-bold text-gray-800">{tx.warehouse?.name || 'Main Warehouse'}</span>
                      <span className="block font-mono text-[10px] text-gray-500">[{tx.warehouse?.code}]</span>
                    </td>

                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <span className={`font-mono text-sm font-extrabold ${isPositive ? 'text-green-700' : 'text-red-700'}`}>
                        {isPositive ? `+${tx.quantity_change}` : tx.quantity_change}
                      </span>
                      <span className="text-[10px] text-gray-500 block">{tx.stock_item?.unit_of_measure}</span>
                    </td>

                    <td className="px-4 py-3 text-right font-mono text-gray-700">
                      R{tx.unit_cost.toLocaleString()}
                    </td>

                    <td className="px-4 py-3 max-w-xs">
                      {tx.reference_number && (
                        <span className="font-mono font-bold text-gray-800 bg-gray-100 px-1.5 py-0.5 rounded mr-1">
                          {tx.reference_number}
                        </span>
                      )}
                      <span className="text-gray-600 italic">{tx.notes || '—'}</span>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap text-gray-600 font-medium">
                      {tx.performed_by}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
