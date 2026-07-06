'use client';

import React, { useState } from 'react';
import { Warehouse, StockItem } from '@/types/warehouse';
import { useWarehouseMutations } from '@/hooks/use-warehouse';
import { Check, AlertCircle, ArrowRightLeft, Plus, Trash2 } from 'lucide-react';

interface TransferFormProps {
  warehouses: Warehouse[];
  stockItems: StockItem[];
  onSuccess: () => void;
  onCancel: () => void;
}

export function TransferForm({ warehouses, stockItems, onSuccess, onCancel }: TransferFormProps) {
  const { createStockTransfer } = useWarehouseMutations();

  const [fromWarehouseId, setFromWarehouseId] = useState(warehouses[0]?.id || 'wh-1');
  const [toWarehouseId, setToWarehouseId] = useState(warehouses[1]?.id || 'wh-2');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<{ stock_item_id: string; quantity: number }[]>([
    { stock_item_id: stockItems[0]?.id || 'sku-1', quantity: 2 },
  ]);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addItemRow = () => {
    setItems((prev) => [...prev, { stock_item_id: stockItems[0]?.id || 'sku-1', quantity: 1 }]);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index: number, field: 'stock_item_id' | 'quantity', value: any) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fromWarehouseId === toWarehouseId) {
      setError('Source and destination warehouse locations must be different.');
      return;
    }

    if (items.some((it) => it.quantity <= 0)) {
      setError('All requested transfer quantities must be greater than zero.');
      return;
    }

    setIsSubmitting(true);
    try {
      await createStockTransfer.mutateAsync({
        fromWarehouseId,
        toWarehouseId,
        items,
        notes,
      });
      onSuccess();
    } catch (err: any) {
      setError(err?.message || 'Failed to dispatch inter-warehouse transfer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-sm">
      {error && (
        <div className="flex items-center gap-2 rounded bg-red-50 p-3 text-red-800 border border-red-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <h4 className="font-bold text-gray-900 border-b pb-2 flex items-center gap-2">
          <ArrowRightLeft className="h-4 w-4 text-yellow-600" />
          Transfer Routing & Requisition Notice
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Source Warehouse (Dispatch From) <span className="text-red-500">*</span>
            </label>
            <select
              value={fromWarehouseId}
              onChange={(e) => setFromWarehouseId(e.target.value)}
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white font-semibold text-gray-900"
            >
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Destination Location (Receive To) <span className="text-red-500">*</span>
            </label>
            <select
              value={toWarehouseId}
              onChange={(e) => setToWarehouseId(e.target.value)}
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white font-semibold text-yellow-800"
            >
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.code})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Requisition Notes & Instructions</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Weekly van stock replenishment for CPT field technicians, Emergency boiler seals for Hilton..."
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white"
            />
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center justify-between border-b pb-2">
          <h4 className="font-bold text-gray-900">Requested Stock Items & Quantities</h4>
          <button
            type="button"
            onClick={addItemRow}
            className="flex items-center gap-1 rounded bg-gray-200 px-2.5 py-1 text-xs font-bold text-gray-700 hover:bg-gray-300"
          >
            <Plus className="h-3.5 w-3.5" /> Add Another SKU
          </button>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 rounded bg-white p-2.5 border shadow-2xs">
              <span className="font-mono text-xs font-bold text-gray-400">#{idx + 1}</span>
              <div className="flex-1">
                <select
                  value={item.stock_item_id}
                  onChange={(e) => handleItemChange(idx, 'stock_item_id', e.target.value)}
                  className="w-full rounded border border-gray-300 p-1.5 text-xs font-medium focus:border-yellow-600 focus:outline-none"
                >
                  {stockItems.map((sku) => (
                    <option key={sku.id} value={sku.id}>
                      [{sku.sku}] {sku.name} ({sku.unit_of_measure})
                    </option>
                  ))}
                </select>
              </div>
              <div className="w-28">
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))}
                  className="w-full rounded border border-gray-300 p-1.5 font-mono text-xs font-bold text-center focus:border-yellow-600 focus:outline-none"
                />
              </div>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItemRow(idx)}
                  className="rounded p-1 text-gray-400 hover:bg-red-100 hover:text-red-700"
                  title="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 rounded bg-yellow-600 px-5 py-2 text-sm font-bold text-white shadow hover:bg-yellow-700 disabled:opacity-50"
        >
          <Check className="h-4 w-4" />
          {isSubmitting ? 'Dispatching Transfer...' : 'Dispatch Transfer Shipment'}
        </button>
      </div>
    </form>
  );
}
