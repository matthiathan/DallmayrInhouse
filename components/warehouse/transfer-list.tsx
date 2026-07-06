'use client';

import React, { useState } from 'react';
import { useStockTransfers, useWarehouses, useWarehouseMutations } from '@/hooks/use-warehouse';
import { StockTransfer } from '@/types/warehouse';
import { Modal } from '@/components/ui/modal';
import { TransferForm } from '@/components/warehouse/transfer-form';
import { useStockItems } from '@/hooks/use-warehouse';
import {
  ArrowRightLeft,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  Building2,
  MapPin,
  RefreshCw,
} from 'lucide-react';

export function TransferList() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [warehouseFilter, setWarehouseFilter] = useState('all');

  const { data: transfers = [], isLoading, refetch } = useStockTransfers({
    status: statusFilter,
    warehouse_id: warehouseFilter,
  });
  const { data: warehouses = [] } = useWarehouses();
  const { data: stockItems = [] } = useStockItems();
  const { receiveStockTransfer } = useWarehouseMutations();

  const [isNewOpen, setIsNewOpen] = useState(false);
  const [receivingId, setReceivingId] = useState<string | null>(null);

  const handleReceive = async (transfer: StockTransfer) => {
    if (!window.confirm(`Confirm receipt of Transfer ${transfer.transfer_number} at ${transfer.to_warehouse?.name}? This will update stock levels in the receiving location.`)) {
      return;
    }
    setReceivingId(transfer.id);
    try {
      await receiveStockTransfer.mutateAsync(transfer.id);
      refetch();
    } catch (err: any) {
      alert(err?.message || 'Failed to receive stock transfer.');
    } finally {
      setReceivingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in_transit':
        return 'bg-amber-100 text-amber-800 border-amber-300 font-bold';
      case 'received':
        return 'bg-green-100 text-green-800 border-green-300 font-bold';
      case 'approved':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'requested':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-gray-900 flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-yellow-600" />
            Inter-Warehouse & Van Stock Transfers
          </h2>
          <p className="text-xs text-gray-500">
            Dispatch spares, coffee, and consumables between national depots and technician vehicles with full audit traceability.
          </p>
        </div>

        <button
          onClick={() => setIsNewOpen(true)}
          className="flex items-center gap-1.5 rounded bg-yellow-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-yellow-700"
        >
          <Plus className="h-4 w-4" />
          Dispatch New Transfer
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All Transfers' },
            { id: 'in_transit', label: 'In Transit / Dispatched' },
            { id: 'received', label: 'Received / Completed' },
            { id: 'approved', label: 'Approved & Pending Dispatch' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                statusFilter === tab.id
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={warehouseFilter}
            onChange={(e) => setWarehouseFilter(e.target.value)}
            className="rounded border border-gray-300 p-1.5 text-xs font-semibold text-gray-700 focus:border-yellow-600 focus:outline-none"
          >
            <option value="all">Filter by Warehouse Location</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.code})
              </option>
            ))}
          </select>

          <button
            onClick={() => refetch()}
            className="rounded border border-gray-300 bg-gray-50 p-1.5 text-gray-600 hover:bg-gray-100"
            title="Refresh Transfers"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Transfer List */}
      {isLoading ? (
        <div className="rounded-lg bg-white p-12 text-center text-gray-500 shadow-sm">Loading inter-warehouse transfers...</div>
      ) : transfers.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white p-16 text-center">
          <ArrowRightLeft className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <h3 className="text-base font-bold text-gray-900">No transfer records found</h3>
          <p className="mt-1 text-xs text-gray-500">Dispatch stock between distribution centers or van stocks to see shipment logs here.</p>
          <button
            onClick={() => setIsNewOpen(true)}
            className="mt-4 rounded bg-yellow-600 px-4 py-2 text-xs font-bold text-white hover:bg-yellow-700"
          >
            Create First Transfer
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {transfers.map((t) => (
            <div key={t.id} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition hover:border-yellow-500">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b pb-3.5">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-extrabold text-yellow-800 bg-yellow-50 px-3 py-1 rounded border border-yellow-200">
                    {t.transfer_number}
                  </span>
                  <span className={`rounded-full border px-3 py-0.5 text-xs font-bold uppercase ${getStatusBadge(t.status)}`}>
                    {t.status.replace('_', ' ')}
                  </span>
                  <span className="text-xs text-gray-500">
                    Dispatched: {t.dispatched_at ? new Date(t.dispatched_at).toLocaleString() : new Date(t.created_at).toLocaleString()}
                  </span>
                </div>

                {t.status === 'in_transit' && (
                  <button
                    onClick={() => handleReceive(t)}
                    disabled={receivingId === t.id}
                    className="flex items-center gap-1.5 rounded bg-green-600 px-4 py-1.5 text-xs font-bold text-white shadow hover:bg-green-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {receivingId === t.id ? 'Processing Receipt...' : 'Confirm Shipment Received'}
                  </button>
                )}
                {t.status === 'received' && (
                  <span className="text-xs font-bold text-green-700 flex items-center gap-1 bg-green-50 px-2.5 py-1 rounded border border-green-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Received on {t.received_at ? new Date(t.received_at).toLocaleDateString() : 'Today'}
                  </span>
                )}
              </div>

              {/* Route */}
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 bg-gray-50 p-3.5 rounded-lg border border-gray-200">
                <div className="flex items-start gap-2.5">
                  <Building2 className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-gray-400 block">Dispatch Source (From)</span>
                    <span className="font-bold text-gray-900 text-sm">{t.from_warehouse?.name || 'Main Warehouse'}</span>
                    <span className="font-mono text-xs text-gray-500 block">[{t.from_warehouse?.code}]</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 sm:border-l sm:pl-4">
                  <Truck className="h-4 w-4 text-yellow-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-yellow-700 block">Destination Location (To)</span>
                    <span className="font-bold text-gray-900 text-sm">{t.to_warehouse?.name || 'Destination Depot'}</span>
                    <span className="font-mono text-xs text-yellow-800 font-semibold block">[{t.to_warehouse?.code}]</span>
                  </div>
                </div>
              </div>

              {/* Items */}
              {t.items && t.items.length > 0 && (
                <div className="mt-3 overflow-x-auto">
                  <table className="min-w-full text-xs">
                    <thead className="bg-gray-100 text-[10px] uppercase text-gray-500 font-extrabold">
                      <tr>
                        <th className="px-3 py-2 text-left">SKU</th>
                        <th className="px-3 py-2 text-left">Item Title</th>
                        <th className="px-3 py-2 text-right">Qty Dispatched</th>
                        <th className="px-3 py-2 text-right">Qty Received</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {t.items.map((it) => (
                        <tr key={it.id} className="hover:bg-gray-50">
                          <td className="px-3 py-1.5 font-mono font-bold text-yellow-800">{it.stock_item?.sku || it.stock_item_id}</td>
                          <td className="px-3 py-1.5 font-semibold text-gray-800">{it.stock_item?.name || 'Stock Item'}</td>
                          <td className="px-3 py-1.5 text-right font-mono font-bold text-gray-900">{it.quantity_shipped} {it.stock_item?.unit_of_measure}</td>
                          <td className="px-3 py-1.5 text-right font-mono font-bold">
                            <span className={t.status === 'received' ? 'text-green-700' : 'text-gray-400'}>
                              {t.status === 'received' ? it.quantity_shipped : '—'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {t.notes && (
                <div className="mt-3 text-xs text-gray-700 bg-yellow-50/40 p-2 rounded border border-yellow-100 italic">
                  <strong>Requisition Notes:</strong> {t.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isNewOpen} onClose={() => setIsNewOpen(false)} title="Dispatch Inter-Warehouse Stock Transfer">
        <TransferForm
          warehouses={warehouses}
          stockItems={stockItems}
          onSuccess={() => { setIsNewOpen(false); refetch(); }}
          onCancel={() => setIsNewOpen(false)}
        />
      </Modal>
    </div>
  );
}
