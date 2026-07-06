'use client';

import React, { useState } from 'react';
import { StockLevel, Warehouse, StockItem } from '@/types/warehouse';
import { useWarehouseMutations } from '@/hooks/use-warehouse';
import { Check, AlertCircle, PlusCircle, MinusCircle, DollarSign, Package } from 'lucide-react';

interface StockAdjustmentFormProps {
  stockLevel?: StockLevel;
  warehouses: Warehouse[];
  stockItems: StockItem[];
  onSuccess: () => void;
  onCancel: () => void;
}

export function StockAdjustmentForm({ stockLevel, warehouses, stockItems, onSuccess, onCancel }: StockAdjustmentFormProps) {
  const { adjustStockLevel } = useWarehouseMutations();

  const [warehouseId, setWarehouseId] = useState(stockLevel?.warehouse_id || (warehouses[0]?.id || 'wh-1'));
  const [stockItemId, setStockItemId] = useState(stockLevel?.stock_item_id || (stockItems[0]?.id || 'sku-1'));
  const [adjustmentType, setAdjustmentType] = useState<'receipt' | 'issue' | 'writeoff' | 'count'>('receipt');
  const [quantity, setQuantity] = useState<number>(10);
  const [reason, setReason] = useState('');
  const [binLocation, setBinLocation] = useState(stockLevel?.bin_location || 'RECV-01');
  const [unitCost, setUnitCost] = useState<number>(
    stockLevel?.stock_item?.standard_cost || (stockItems.find((i) => i.id === stockItemId)?.standard_cost || 100)
  );

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!reason.trim()) {
      setError('Please provide a reference or reason for this inventory adjustment.');
      return;
    }

    if (quantity <= 0) {
      setError('Quantity must be greater than zero.');
      return;
    }

    let change = quantity;
    if (adjustmentType === 'issue' || adjustmentType === 'writeoff') {
      change = -quantity;
    } else if (adjustmentType === 'count') {
      // If count adjustment, calculate diff from current on hand
      const current = stockLevel ? stockLevel.quantity_on_hand : 0;
      change = quantity - current;
    }

    setIsSubmitting(true);
    try {
      await adjustStockLevel.mutateAsync({
        warehouseId,
        stockItemId,
        quantityChange: change,
        reason: `${adjustmentType.toUpperCase()}: ${reason}`,
        binLocation,
        unitCost,
      });
      onSuccess();
    } catch (err: any) {
      setError(err?.message || 'Failed to post inventory adjustment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedItem = stockItems.find((i) => i.id === stockItemId);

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
          <Package className="h-4 w-4 text-yellow-600" />
          Target Stock SKU & Warehouse Location
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Warehouse / Depot</label>
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              disabled={!!stockLevel}
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white font-semibold disabled:bg-gray-100"
            >
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Stock Item (SKU)</label>
            <select
              value={stockItemId}
              onChange={(e) => {
                setStockItemId(e.target.value);
                const it = stockItems.find((i) => i.id === e.target.value);
                if (it) setUnitCost(it.standard_cost);
              }}
              disabled={!!stockLevel}
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white font-mono disabled:bg-gray-100"
            >
              {stockItems.map((i) => (
                <option key={i.id} value={i.id}>
                  [{i.sku}] {i.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedItem && (
          <div className="rounded bg-white p-3 border text-xs flex justify-between items-center">
            <div>
              <span className="font-bold text-gray-900">{selectedItem.name}</span>
              <span className="text-gray-500 block">Category: {selectedItem.category.replace('_', ' ')}</span>
            </div>
            <div className="text-right">
              <span className="font-mono font-bold text-yellow-700">Cost: R{selectedItem.standard_cost}</span>
              <span className="text-gray-500 block">UOM: {selectedItem.unit_of_measure}</span>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <h4 className="font-bold text-gray-900 border-b pb-2 flex items-center gap-2">
          <PlusCircle className="h-4 w-4 text-yellow-600" />
          Adjustment Type & Quantity
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Transaction Action</label>
            <select
              value={adjustmentType}
              onChange={(e) => setAdjustmentType(e.target.value as any)}
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white font-bold"
            >
              <option value="receipt">+ Goods Receipt / Stock In (Add)</option>
              <option value="issue">- Tech Job Issue / Dispatch (Deduct)</option>
              <option value="writeoff">- Damage / Quarantine Write-off (Deduct)</option>
              <option value="count">© Physical Stocktake Count (Set new exact total)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              {adjustmentType === 'count' ? 'New Exact Counted Quantity' : 'Quantity Change'} <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full rounded border border-gray-300 p-2 text-sm font-mono font-extrabold focus:border-yellow-600 focus:outline-none bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Bin / Shelf Location</label>
            <input
              type="text"
              value={binLocation}
              onChange={(e) => setBinLocation(e.target.value)}
              placeholder="e.g. A-04-02, VAN-SHELF"
              className="w-full rounded border border-gray-300 p-2 font-mono text-sm focus:border-yellow-600 focus:outline-none bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Unit Valuation Cost (R)</label>
            <input
              type="number"
              step="0.01"
              value={unitCost}
              onChange={(e) => setUnitCost(Number(e.target.value))}
              className="w-full rounded border border-gray-300 p-2 font-mono text-sm focus:border-yellow-600 focus:outline-none bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Reference / Reason Note <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. PO-DAL-9921 Shipment arrived, Emergency replacement at Hilton Hotel, Carton damaged by water..."
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white"
            />
          </div>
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
          {isSubmitting ? 'Posting Adjustment...' : 'Post Stock Adjustment'}
        </button>
      </div>
    </form>
  );
}
