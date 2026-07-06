'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useStockItems, useStockLevels, useWarehouses } from '@/hooks/use-warehouse';
import { StockItem, StockLevel } from '@/types/warehouse';
import { Modal } from '@/components/ui/modal';
import { StockItemForm } from '@/components/warehouse/stock-item-form';
import { StockAdjustmentForm } from '@/components/warehouse/stock-adjustment-form';
import {
  Package,
  Search,
  Plus,
  Filter,
  AlertTriangle,
  RefreshCw,
  Edit2,
  Sliders,
  DollarSign,
  Layers,
  CheckCircle2,
  MapPin,
  Building2,
} from 'lucide-react';

export function StockList() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [warehouseFilter, setWarehouseFilter] = useState('all');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const { data: warehouses = [] } = useWarehouses();
  const { data: stockItems = [] } = useStockItems({ category: categoryFilter, search });
  const { data: stockLevels = [], isLoading, refetch } = useStockLevels({
    warehouse_id: warehouseFilter,
    low_stock_only: lowStockOnly,
    search,
  });

  const [isNewSkuOpen, setIsNewSkuOpen] = useState(false);
  const [selectedSku, setSelectedSku] = useState<StockItem | undefined>(undefined);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<StockLevel | undefined>(undefined);

  // Group levels by SKU if warehouseFilter is 'all'
  const skuTotalMap = React.useMemo(() => {
    const map = new Map<string, { totalOnHand: number; totalReserved: number; items: StockLevel[] }>();
    stockLevels.forEach((lvl) => {
      const current = map.get(lvl.stock_item_id) || { totalOnHand: 0, totalReserved: 0, items: [] };
      current.totalOnHand += lvl.quantity_on_hand;
      current.totalReserved += lvl.quantity_reserved;
      current.items.push(lvl);
      map.set(lvl.stock_item_id, current);
    });
    return map;
  }, [stockLevels]);

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'spare_part':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'coffee_beans':
        return 'bg-amber-100 text-amber-900 border-amber-300 font-bold';
      case 'ingredients':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'water_filter':
        return 'bg-cyan-100 text-cyan-800 border-cyan-300';
      case 'cleaning_supply':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Action Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-gray-900 flex items-center gap-2">
            <Package className="h-5 w-5 text-yellow-600" />
            Stock SKUs & Multi-Warehouse Inventory Levels
          </h2>
          <p className="text-xs text-gray-500">
            Real-time bin quantities, valuation, low stock thresholds, and van replenishment tracking.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => { setSelectedLevel(undefined); setIsAdjustOpen(true); }}
            className="flex items-center gap-1.5 rounded border border-gray-300 bg-white px-3.5 py-2 text-xs font-bold text-gray-700 shadow-sm hover:bg-gray-50"
          >
            <Sliders className="h-3.5 w-3.5 text-yellow-600" />
            Post Inventory Adjustment
          </button>
          <button
            onClick={() => { setSelectedSku(undefined); setIsNewSkuOpen(true); }}
            className="flex items-center gap-1.5 rounded bg-yellow-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-yellow-700"
          >
            <Plus className="h-4 w-4" />
            Register New Stock SKU
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by SKU, Item Title, Bin Number, or Supplier Part..."
            className="w-full rounded-md border border-gray-300 pl-9 pr-4 py-2 text-sm focus:border-yellow-600 focus:outline-none focus:ring-1 focus:ring-yellow-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={warehouseFilter}
            onChange={(e) => setWarehouseFilter(e.target.value)}
            className="rounded border border-gray-300 p-2 text-xs font-semibold text-gray-700 focus:border-yellow-600 focus:outline-none"
          >
            <option value="all">All Warehouses & Van Stocks</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.code})
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded border border-gray-300 p-2 text-xs font-semibold text-gray-700 focus:border-yellow-600 focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="spare_part">Spare Parts</option>
            <option value="coffee_beans">Coffee Beans</option>
            <option value="ingredients">Ingredients</option>
            <option value="water_filter">Water Filters</option>
            <option value="cleaning_supply">Cleaning Supplies</option>
            <option value="cups_lids">Cups & Disposables</option>
          </select>

          <button
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className={`flex items-center gap-1.5 rounded px-3 py-2 text-xs font-bold transition ${
              lowStockOnly
                ? 'bg-red-600 text-white shadow-sm'
                : 'border border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Low Stock Alerts Only
          </button>

          <button
            onClick={() => refetch()}
            className="rounded border border-gray-300 bg-gray-50 p-2 text-gray-600 hover:bg-gray-100"
            title="Refresh Stock Table"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Stock Table */}
      {isLoading ? (
        <div className="rounded-lg bg-white p-12 text-center text-gray-500 shadow-sm">Loading multi-warehouse inventory...</div>
      ) : stockLevels.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white p-16 text-center">
          <Package className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <h3 className="text-base font-bold text-gray-900">No inventory records matching your filter</h3>
          <p className="mt-1 text-xs text-gray-500">Try clearing the search query or warehouse filter to see all stock SKUs.</p>
          <button
            onClick={() => { setSearch(''); setCategoryFilter('all'); setWarehouseFilter('all'); setLowStockOnly(false); }}
            className="mt-4 rounded bg-gray-900 px-4 py-2 text-xs font-semibold text-white hover:bg-gray-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-4 py-3.5 text-left">SKU & Identification</th>
                <th className="px-4 py-3.5 text-left">Category</th>
                <th className="px-4 py-3.5 text-left">Warehouse / Bin Location</th>
                <th className="px-4 py-3.5 text-right">On Hand</th>
                <th className="px-4 py-3.5 text-right">Reserved</th>
                <th className="px-4 py-3.5 text-right">Available</th>
                <th className="px-4 py-3.5 text-right">Min / Target</th>
                <th className="px-4 py-3.5 text-right">Unit Cost</th>
                <th className="px-4 py-3.5 text-right">Valuation</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {stockLevels.map((lvl) => {
                const item = lvl.stock_item;
                if (!item) return null;

                const available = lvl.quantity_on_hand - lvl.quantity_reserved;
                const isLow = available <= item.min_reorder_level;
                const totalValuation = lvl.quantity_on_hand * item.standard_cost;

                return (
                  <tr key={lvl.id} className={`hover:bg-yellow-50/30 transition ${isLow ? 'bg-red-50/40' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {isLow && (
                          <span title="Low Stock Threshold Breached" className="text-red-600 shrink-0">
                            <AlertTriangle className="h-4 w-4" />
                          </span>
                        )}
                        <div>
                          <div className="font-mono text-xs font-bold text-yellow-800">{item.sku}</div>
                          <div className="font-bold text-gray-900 leading-tight">{item.name}</div>
                          {item.supplier_part_number && (
                            <div className="text-[10px] text-gray-400">P/N: {item.supplier_part_number}</div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${getCategoryBadge(item.category)}`}>
                        {item.category.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 font-bold text-gray-800 text-xs">
                        <Building2 className="h-3.5 w-3.5 text-gray-400" />
                        {lvl.warehouse?.code || 'MAIN'}
                      </div>
                      <div className="font-mono text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3 w-3 text-yellow-600" /> Bin: <span className="font-bold text-gray-700">{lvl.bin_location || 'UNASSIGNED'}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-right font-mono text-sm font-bold text-gray-900">
                      {lvl.quantity_on_hand.toLocaleString()} <span className="text-[10px] text-gray-500 font-sans">{item.unit_of_measure}</span>
                    </td>

                    <td className="px-4 py-3 text-right font-mono text-xs font-medium text-amber-700">
                      {lvl.quantity_reserved > 0 ? `${lvl.quantity_reserved.toLocaleString()}` : '0'}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <span className={`font-mono text-sm font-extrabold ${isLow ? 'text-red-700 font-black' : 'text-green-700'}`}>
                        {available.toLocaleString()}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-right text-xs font-mono text-gray-500">
                      <span className="text-red-600 font-bold">{item.min_reorder_level}</span> / {item.target_stock_level}
                    </td>

                    <td className="px-4 py-3 text-right font-mono text-xs text-gray-700">
                      R{item.standard_cost.toLocaleString()}
                    </td>

                    <td className="px-4 py-3 text-right font-mono text-xs font-bold text-gray-900">
                      R{totalValuation.toLocaleString()}
                    </td>

                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => { setSelectedLevel(lvl); setIsAdjustOpen(true); }}
                          className="rounded bg-gray-100 px-2 py-1 text-[11px] font-bold text-gray-700 hover:bg-yellow-600 hover:text-white transition"
                          title="Adjust Stock Level"
                        >
                          Adjust
                        </button>
                        <button
                          onClick={() => { setSelectedSku(item); setIsNewSkuOpen(true); }}
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-800"
                          title="Edit SKU Specifications"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      <Modal isOpen={isNewSkuOpen} onClose={() => setIsNewSkuOpen(false)} title={selectedSku ? 'Edit Stock SKU Specifications' : 'Register New Stock Keeping Unit (SKU)'}>
        <StockItemForm
          initialData={selectedSku}
          onSuccess={() => { setIsNewSkuOpen(false); refetch(); }}
          onCancel={() => setIsNewSkuOpen(false)}
        />
      </Modal>

      <Modal isOpen={isAdjustOpen} onClose={() => setIsAdjustOpen(false)} title="Post Manual Inventory Adjustment / Receipt">
        <StockAdjustmentForm
          stockLevel={selectedLevel}
          warehouses={warehouses}
          stockItems={stockItems}
          onSuccess={() => { setIsAdjustOpen(false); refetch(); }}
          onCancel={() => setIsAdjustOpen(false)}
        />
      </Modal>
    </div>
  );
}
