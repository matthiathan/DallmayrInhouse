'use client';

import React, { useState } from 'react';
import { StockItem, StockCategory, UnitOfMeasure } from '@/types/warehouse';
import { useWarehouseMutations } from '@/hooks/use-warehouse';
import { Package, DollarSign, ShieldAlert, Barcode, Truck, Check, AlertCircle } from 'lucide-react';

interface StockItemFormProps {
  initialData?: StockItem;
  onSuccess: () => void;
  onCancel: () => void;
}

export function StockItemForm({ initialData, onSuccess, onCancel }: StockItemFormProps) {
  const { createStockItem, updateStockItem } = useWarehouseMutations();

  const [formData, setFormData] = useState<Partial<StockItem>>({
    sku: initialData?.sku || '',
    name: initialData?.name || '',
    category: initialData?.category || 'spare_part',
    subcategory: initialData?.subcategory || '',
    description: initialData?.description || '',
    unit_of_measure: initialData?.unit_of_measure || 'each',
    min_reorder_level: initialData?.min_reorder_level ?? 10,
    safety_stock_level: initialData?.safety_stock_level ?? 5,
    target_stock_level: initialData?.target_stock_level ?? 50,
    standard_cost: initialData?.standard_cost ?? 100,
    selling_price: initialData?.selling_price ?? 200,
    supplier_name: initialData?.supplier_name || '',
    supplier_part_number: initialData?.supplier_part_number || '',
    barcode: initialData?.barcode || '',
    is_active: initialData?.is_active ?? true,
  });

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    let parsedValue: any = value;
    if (type === 'number') {
      parsedValue = value === '' ? 0 : Number(value);
    } else if (type === 'checkbox') {
      parsedValue = (e.target as HTMLInputElement).checked;
    }
    setFormData((prev) => ({ ...prev, [name]: parsedValue }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.sku?.trim() || !formData.name?.trim()) {
      setError('SKU and Item Name are mandatory fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (initialData?.id) {
        await updateStockItem.mutateAsync({ id: initialData.id, ...formData });
      } else {
        await createStockItem.mutateAsync(formData);
      }
      onSuccess();
    } catch (err: any) {
      setError(err?.message || 'Failed to save stock item specifications.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-sm">
      {error && (
        <div className="flex items-center gap-2 rounded-md bg-red-50 p-3 text-red-800 border border-red-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Section 1: Basic SKU Info */}
      <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <h4 className="font-bold text-gray-900 flex items-center gap-2 border-b pb-2">
          <Package className="h-4 w-4 text-yellow-600" />
          1. Stock SKU & Identification
        </h4>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Stock Keeping Unit (SKU) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="sku"
              required
              value={formData.sku || ''}
              onChange={handleChange}
              placeholder="e.g. WMF-1500-S-BOILER-SEAL"
              className="w-full rounded border border-gray-300 p-2 font-mono text-sm focus:border-yellow-600 focus:outline-none bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Item Description / Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name || ''}
              onChange={handleChange}
              placeholder="e.g. WMF 1500S Boiler Sealing Ring Set"
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Stock Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white"
            >
              <option value="spare_part">Spare Part & Components</option>
              <option value="coffee_beans">Coffee Beans & Roasts</option>
              <option value="ingredients">Soluble Ingredients (Milk, Cocoa)</option>
              <option value="water_filter">Water Filtration Cartridges</option>
              <option value="cleaning_supply">Cleaning & Chemical Supplies</option>
              <option value="cups_lids">Cups, Lids & Disposables</option>
              <option value="merchandising">Merchandising & POS Material</option>
              <option value="general">General Asset Consumables</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Subcategory / Engineering Group</label>
            <input
              type="text"
              name="subcategory"
              value={formData.subcategory || ''}
              onChange={handleChange}
              placeholder="e.g. Hydraulics & Seals, Brew Groups"
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Detailed Technical Description</label>
            <textarea
              name="description"
              rows={2}
              value={formData.description || ''}
              onChange={handleChange}
              placeholder="Specify compatibility, temperature ratings, packaging quantities..."
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Inventory & Thresholds */}
      <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <h4 className="font-bold text-gray-900 flex items-center gap-2 border-b pb-2">
          <ShieldAlert className="h-4 w-4 text-yellow-600" />
          2. Reorder Thresholds & Safety Stock
        </h4>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Unit of Measure</label>
            <select
              name="unit_of_measure"
              value={formData.unit_of_measure}
              onChange={handleChange}
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white font-semibold"
            >
              <option value="each">Each / Piece (ea)</option>
              <option value="kg">Kilogram (kg)</option>
              <option value="box">Box / Carton (box)</option>
              <option value="pack">Pack / Bundle (pk)</option>
              <option value="liter">Liter (L)</option>
              <option value="set">Set / Kit (set)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Min Reorder Level</label>
            <input
              type="number"
              name="min_reorder_level"
              min={0}
              value={formData.min_reorder_level ?? 0}
              onChange={handleChange}
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white font-bold text-red-700"
            />
            <span className="text-[10px] text-gray-500">Triggers reorder alert</span>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Safety Stock Level</label>
            <input
              type="number"
              name="safety_stock_level"
              min={0}
              value={formData.safety_stock_level ?? 0}
              onChange={handleChange}
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white font-semibold text-amber-700"
            />
            <span className="text-[10px] text-gray-500">Emergency buffer stock</span>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Target Stock Level</label>
            <input
              type="number"
              name="target_stock_level"
              min={0}
              value={formData.target_stock_level ?? 0}
              onChange={handleChange}
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white font-bold text-green-700"
            />
            <span className="text-[10px] text-gray-500">Ideal replenishment cap</span>
          </div>
        </div>
      </div>

      {/* Section 3: Costing & Supplier */}
      <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <h4 className="font-bold text-gray-900 flex items-center gap-2 border-b pb-2">
          <DollarSign className="h-4 w-4 text-yellow-600" />
          3. Valuation & Supplier Sourcing
        </h4>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Standard Unit Cost (R)</label>
            <input
              type="number"
              name="standard_cost"
              step="0.01"
              min={0}
              value={formData.standard_cost ?? 0}
              onChange={handleChange}
              className="w-full rounded border border-gray-300 p-2 text-sm font-mono font-bold focus:border-yellow-600 focus:outline-none bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Standard Selling / Billable Price (R)</label>
            <input
              type="number"
              name="selling_price"
              step="0.01"
              min={0}
              value={formData.selling_price ?? 0}
              onChange={handleChange}
              className="w-full rounded border border-gray-300 p-2 text-sm font-mono font-bold focus:border-yellow-600 focus:outline-none bg-white text-yellow-800"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Primary Supplier Name</label>
            <input
              type="text"
              name="supplier_name"
              value={formData.supplier_name || ''}
              onChange={handleChange}
              placeholder="e.g. WMF Group AG, Brita South Africa"
              className="w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Supplier Part / Catalog Number</label>
            <input
              type="text"
              name="supplier_part_number"
              value={formData.supplier_part_number || ''}
              onChange={handleChange}
              placeholder="e.g. WMF-33-2891-0000"
              className="w-full rounded border border-gray-300 p-2 font-mono text-sm focus:border-yellow-600 focus:outline-none bg-white"
            />
          </div>
        </div>
      </div>

      {/* Buttons */}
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
          {isSubmitting ? 'Saving SKU...' : initialData?.id ? 'Update Stock Item' : 'Register Stock Item'}
        </button>
      </div>
    </form>
  );
}
