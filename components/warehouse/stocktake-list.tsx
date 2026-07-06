'use client';

import React, { useState } from 'react';
import { useStocktakes, useWarehouses, useStockItems, useWarehouseMutations } from '@/hooks/use-warehouse';
import { Stocktake, StocktakeItem } from '@/types/warehouse';
import { Modal } from '@/components/ui/modal';
import {
  ClipboardCheck,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Search,
  Building2,
  Calendar,
  User,
  Check,
  X,
  FileText,
} from 'lucide-react';

export function StocktakeList() {
  const [warehouseFilter, setWarehouseFilter] = useState('all');

  const { data: stocktakes = [], isLoading, refetch } = useStocktakes(warehouseFilter);
  const { data: warehouses = [] } = useWarehouses();
  const { data: stockItems = [] } = useStockItems();

  const [isNewOpen, setIsNewOpen] = useState(false);
  const [selectedStocktake, setSelectedStocktake] = useState<Stocktake | null>(null);

  // New stocktake modal state
  const [newWhId, setNewWhId] = useState(warehouses[0]?.id || 'wh-1');
  const [newNotes, setNewNotes] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateStocktake = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setTimeout(() => {
      alert('New physical stocktake cycle count created. Technicians can now input counted quantities.');
      setIsCreating(false);
      setIsNewOpen(false);
      refetch();
    }, 600);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in_progress':
        return 'bg-amber-100 text-amber-800 border-amber-300 font-bold';
      case 'under_review':
        return 'bg-blue-100 text-blue-800 border-blue-300 font-bold';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-300 font-bold';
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
            <ClipboardCheck className="h-5 w-5 text-yellow-600" />
            Physical Stocktakes & Cycle Count Audits
          </h2>
          <p className="text-xs text-gray-500">
            Conduct scheduled physical audits across depots and mobile technician vans. Track variance reasons and post write-offs.
          </p>
        </div>

        <button
          onClick={() => setIsNewOpen(true)}
          className="flex items-center gap-1.5 rounded bg-yellow-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-yellow-700"
        >
          <Plus className="h-4 w-4" />
          Initiate New Stocktake
        </button>
      </div>

      {/* Filter */}
      <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-gray-400" />
          <span className="text-xs font-bold text-gray-700">Filter Location:</span>
          <select
            value={warehouseFilter}
            onChange={(e) => setWarehouseFilter(e.target.value)}
            className="rounded border border-gray-300 p-1.5 text-xs font-semibold text-gray-700 focus:border-yellow-600 focus:outline-none"
          >
            <option value="all">All Distribution Centers & Van Stocks</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.code})
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs font-bold text-gray-500">
          Showing {stocktakes.length} audit sessions
        </span>
      </div>

      {/* Stocktakes List */}
      {isLoading ? (
        <div className="rounded-lg bg-white p-12 text-center text-gray-500 shadow-sm">Loading stocktake records...</div>
      ) : stocktakes.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white p-16 text-center">
          <ClipboardCheck className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <h3 className="text-base font-bold text-gray-900">No stocktake cycle counts found</h3>
          <p className="mt-1 text-xs text-gray-500">Initiate physical cycle counts to audit physical vs. ERP system inventory levels.</p>
          <button
            onClick={() => setIsNewOpen(true)}
            className="mt-4 rounded bg-yellow-600 px-4 py-2 text-xs font-bold text-white hover:bg-yellow-700"
          >
            Start First Cycle Count
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {stocktakes.map((st) => (
            <div key={st.id} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition hover:border-yellow-500">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b pb-3.5">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-extrabold text-yellow-800 bg-yellow-50 px-3 py-1 rounded border border-yellow-200">
                    {st.stocktake_number}
                  </span>
                  <span className={`rounded-full border px-3 py-0.5 text-xs font-bold uppercase ${getStatusBadge(st.status)}`}>
                    {st.status.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-bold text-gray-800 flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5 text-gray-400" />
                    {st.warehouse?.name || 'Main Warehouse'} ({st.warehouse?.code})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Started: {new Date(st.start_date).toLocaleDateString()}
                  </span>
                  <button
                    onClick={() => setSelectedStocktake(st)}
                    className="rounded border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-yellow-600 hover:text-white transition"
                  >
                    View Count Sheet & Variances ({st.items?.length || 0} items)
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="h-3.5 w-3.5 text-gray-400" />
                  <span>Auditor / Lead: <strong className="text-gray-900">{st.performed_by}</strong></span>
                </div>
                {st.notes && (
                  <div className="text-gray-600 italic">
                    <strong>Audit Scope:</strong> {st.notes}
                  </div>
                )}
              </div>

              {/* Sample items snippet */}
              {st.items && st.items.length > 0 && (
                <div className="mt-4 border-t pt-3">
                  <div className="text-[11px] font-bold text-gray-500 uppercase mb-2">Cycle Count Sheet Snippet & Variances</div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                    {st.items.slice(0, 3).map((it) => (
                      <div key={it.id} className="rounded bg-gray-50 p-2.5 border text-xs flex justify-between items-center">
                        <div>
                          <span className="font-mono font-bold text-yellow-800 block">{it.stock_item?.sku || 'SKU'}</span>
                          <span className="text-gray-700 font-semibold truncate block max-w-[150px]">{it.stock_item?.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-mono">
                            Sys: <span className="font-bold">{it.system_quantity}</span> | Count: <span className="font-bold text-blue-700">{it.counted_quantity ?? '—'}</span>
                          </div>
                          {it.variance !== undefined && it.variance !== 0 && (
                            <span className={`font-mono font-bold text-[10px] px-1.5 py-0.5 rounded ${it.variance < 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                              Var: {it.variance > 0 ? `+${it.variance}` : it.variance}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* New Stocktake Modal */}
      <Modal isOpen={isNewOpen} onClose={() => setIsNewOpen(false)} title="Initiate New Physical Stocktake / Cycle Count">
        <form onSubmit={handleCreateStocktake} className="space-y-4 text-sm">
          <div className="space-y-3 rounded-lg bg-gray-50 p-4 border">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Target Warehouse / Tech Van</label>
              <select
                value={newWhId}
                onChange={(e) => setNewWhId(e.target.value)}
                className="w-full rounded border border-gray-300 p-2 text-sm font-semibold text-gray-900 focus:border-yellow-600 focus:outline-none bg-white"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Audit Scope & Instructions</label>
              <textarea
                rows={3}
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="e.g. Q3 Full Physical Count, Van 04 Spare Parts Check, Boiler Sealing Ring Audit..."
                className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t">
            <button
              type="button"
              onClick={() => setIsNewOpen(false)}
              className="rounded border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className="flex items-center gap-2 rounded bg-yellow-600 px-5 py-2 text-sm font-bold text-white shadow hover:bg-yellow-700"
            >
              <Check className="h-4 w-4" />
              {isCreating ? 'Generating Count Sheet...' : 'Generate Physical Count Sheet'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Details Modal */}
      {selectedStocktake && (
        <Modal isOpen={!!selectedStocktake} onClose={() => setSelectedStocktake(null)} title={`Stocktake Count Sheet: ${selectedStocktake.stocktake_number}`}>
          <div className="space-y-4 text-sm">
            <div className="bg-yellow-50/50 p-3 rounded border border-yellow-200 flex justify-between items-center text-xs">
              <div>
                <span className="font-bold text-gray-900 block">{selectedStocktake.warehouse?.name}</span>
                <span className="text-gray-500">Auditor: {selectedStocktake.performed_by}</span>
              </div>
              <span className={`px-2.5 py-1 rounded font-bold uppercase ${getStatusBadge(selectedStocktake.status)}`}>
                {selectedStocktake.status.replace('_', ' ')}
              </span>
            </div>

            <div className="overflow-x-auto max-h-96 border rounded-lg">
              <table className="min-w-full divide-y divide-gray-200 text-xs">
                <thead className="bg-gray-100 text-[10px] font-extrabold uppercase text-gray-500 sticky top-0">
                  <tr>
                    <th className="px-3 py-2 text-left">SKU</th>
                    <th className="px-3 py-2 text-left">Item Name</th>
                    <th className="px-3 py-2 text-right">System Qty</th>
                    <th className="px-3 py-2 text-right">Physical Count</th>
                    <th className="px-3 py-2 text-right">Variance</th>
                    <th className="px-3 py-2 text-left">Variance Explanation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white font-mono">
                  {selectedStocktake.items?.map((it) => (
                    <tr key={it.id} className="hover:bg-gray-50 font-sans">
                      <td className="px-3 py-2 font-mono font-bold text-yellow-800">{it.stock_item?.sku}</td>
                      <td className="px-3 py-2 font-semibold text-gray-900">{it.stock_item?.name}</td>
                      <td className="px-3 py-2 text-right font-mono font-bold text-gray-600">{it.system_quantity}</td>
                      <td className="px-3 py-2 text-right font-mono font-bold text-blue-700">{it.counted_quantity ?? '—'}</td>
                      <td className="px-3 py-2 text-right font-mono font-extrabold">
                        {it.variance !== undefined && it.variance !== 0 ? (
                          <span className={it.variance < 0 ? 'text-red-600' : 'text-green-600'}>
                            {it.variance > 0 ? `+${it.variance}` : it.variance}
                          </span>
                        ) : (
                          <span className="text-gray-400">0</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-gray-500 italic text-[11px]">{it.variance_reason || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-3 border-t">
              <button
                onClick={() => setSelectedStocktake(null)}
                className="rounded bg-gray-900 px-5 py-2 text-xs font-bold text-white hover:bg-gray-800"
              >
                Close Count Sheet
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
