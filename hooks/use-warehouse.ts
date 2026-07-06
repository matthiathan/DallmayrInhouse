'use client';

import { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import {
  Warehouse,
  StockItem,
  StockLevel,
  StockTransfer,
  StockTransaction,
  Stocktake,
  StocktakeItem,
} from '@/types/warehouse';

// Mock Data for fallback & demo
const mockWarehouses: Warehouse[] = [
  {
    id: 'wh-1',
    name: 'JHB HQ Main Distribution Center',
    code: 'JHB-MAIN',
    branch_id: 'branch-1',
    type: 'main_warehouse',
    address: '14 Enterprise Road, Linbro Business Park, Sandton, Johannesburg',
    manager_name: 'David Van Der Merwe',
    contact_phone: '+27 11 555 0101',
    is_active: true,
    created_at: '2025-01-15T08:00:00Z',
  },
  {
    id: 'wh-2',
    name: 'CPT Tech Van Stock - Van 04 (Johan)',
    code: 'CPT-VAN-04',
    branch_id: 'branch-2',
    type: 'van_stock',
    address: 'Mobile Tech Van - Cape Town Metropolitan Area',
    manager_name: 'Johan Steyn',
    contact_phone: '+27 82 555 0192',
    is_active: true,
    created_at: '2025-02-01T08:00:00Z',
  },
  {
    id: 'wh-3',
    name: 'DUR Coastal Spares & Refurb Bay',
    code: 'DUR-SPARES',
    branch_id: 'branch-3',
    type: 'spares_depot',
    address: 'Unit 8, Riverhorse Valley Industrial Estate, Durban',
    manager_name: 'Sipho Dlamini',
    contact_phone: '+27 31 555 0184',
    is_active: true,
    created_at: '2025-01-20T08:00:00Z',
  },
  {
    id: 'wh-4',
    name: 'JHB Technical Quarantine Bay',
    code: 'JHB-QUAR',
    branch_id: 'branch-1',
    type: 'quarantine',
    address: '14 Enterprise Road (Bay 12), Linbro Business Park, Johannesburg',
    manager_name: 'David Van Der Merwe',
    contact_phone: '+27 11 555 0101',
    is_active: true,
    created_at: '2025-01-15T08:00:00Z',
  },
];

const mockStockItems: StockItem[] = [
  {
    id: 'sku-1',
    sku: 'WMF-1500-S-BOILER-SEAL',
    name: 'WMF 1500S Boiler Sealing Ring Set',
    category: 'spare_part',
    subcategory: 'Hydraulics & Seals',
    description: 'High-temp silicone sealing ring set for primary hot water and steam boiler.',
    unit_of_measure: 'set',
    min_reorder_level: 10,
    safety_stock_level: 5,
    target_stock_level: 40,
    standard_cost: 450,
    selling_price: 850,
    supplier_name: 'WMF Group AG Germany',
    supplier_part_number: 'WMF-33-2891-0000',
    barcode: '4008111092831',
    is_active: true,
    created_at: '2025-01-10T10:00:00Z',
  },
  {
    id: 'sku-2',
    sku: 'DAL-PRODOMO-1KG',
    name: 'Dallmayr Prodomo Whole Bean Coffee 1kg',
    category: 'coffee_beans',
    subcategory: 'Premium Arabica Blend',
    description: 'Full-bodied 100% Arabica coffee blend with low acidity and rich aroma.',
    unit_of_measure: 'kg',
    min_reorder_level: 80,
    safety_stock_level: 40,
    target_stock_level: 400,
    standard_cost: 280,
    selling_price: 420,
    supplier_name: 'Dallmayr Roastery Munich',
    supplier_part_number: 'DAL-ROAST-PRD-01',
    barcode: '4008100120119',
    is_active: true,
    created_at: '2025-01-10T10:00:00Z',
  },
  {
    id: 'sku-3',
    sku: 'FRANKE-CLEAN-TABS-100',
    name: 'Franke Coffee Machine Cleaning Tablets 100pk',
    category: 'cleaning_supply',
    subcategory: 'Chemicals & Detergents',
    description: 'Special formulation cleaning tablets for Franke A600/A800 brew group maintenance.',
    unit_of_measure: 'box',
    min_reorder_level: 20,
    safety_stock_level: 10,
    target_stock_level: 100,
    standard_cost: 320,
    selling_price: 550,
    supplier_name: 'Franke Kaffeemaschinen AG',
    supplier_part_number: 'FRK-560-000-112',
    barcode: '7611320091823',
    is_active: true,
    created_at: '2025-01-12T10:00:00Z',
  },
  {
    id: 'sku-4',
    sku: 'BRITA-C-QUELL-300',
    name: 'Brita Purity C Quell 300 Water Filter Cartridge',
    category: 'water_filter',
    subcategory: 'Filtration Cartridges',
    description: 'Decarbonization filter cartridge protecting coffee boilers against scale build-up.',
    unit_of_measure: 'each',
    min_reorder_level: 15,
    safety_stock_level: 8,
    target_stock_level: 60,
    standard_cost: 1250,
    selling_price: 1890,
    supplier_name: 'Brita Water Filtration Systems',
    supplier_part_number: 'BRT-1002930',
    barcode: '4006387029301',
    is_active: true,
    created_at: '2025-01-12T10:00:00Z',
  },
  {
    id: 'sku-5',
    sku: 'SCHAERER-MILK-PUMP',
    name: 'Schaerer Coffee Soul Milk Pump Assembly',
    category: 'spare_part',
    subcategory: 'Milk Systems',
    description: 'Precision gear pump assembly for automated hot and cold milk frother.',
    unit_of_measure: 'each',
    min_reorder_level: 4,
    safety_stock_level: 2,
    target_stock_level: 15,
    standard_cost: 3400,
    selling_price: 5200,
    supplier_name: 'Schaerer AG Switzerland',
    supplier_part_number: 'SCH-098-2341',
    barcode: '7612399001239',
    is_active: true,
    created_at: '2025-01-15T10:00:00Z',
  },
  {
    id: 'sku-6',
    sku: 'DAL-HOT-CHOC-1KG',
    name: 'Dallmayr Premium Hot Chocolate Powder 1kg',
    category: 'ingredients',
    subcategory: 'Soluble Powders',
    description: 'Rich Belgian-style cocoa powder formulated specifically for automated vending hoppers.',
    unit_of_measure: 'kg',
    min_reorder_level: 50,
    safety_stock_level: 25,
    target_stock_level: 200,
    standard_cost: 145,
    selling_price: 240,
    supplier_name: 'Dallmayr Ingredients Div',
    supplier_part_number: 'DAL-CHOC-1KG',
    barcode: '4008100889123',
    is_active: true,
    created_at: '2025-01-15T10:00:00Z',
  },
  {
    id: 'sku-7',
    sku: 'DAL-PAPER-CUP-250ML',
    name: 'Dallmayr Branded Double-Wall Paper Cups 250ml (1000s)',
    category: 'cups_lids',
    subcategory: 'Disposables',
    description: 'Premium double-wall insulated coffee cups with gold Dallmayr crown branding.',
    unit_of_measure: 'box',
    min_reorder_level: 15,
    safety_stock_level: 5,
    target_stock_level: 80,
    standard_cost: 890,
    selling_price: 1350,
    supplier_name: 'EcoPack Packaging Ltd',
    supplier_part_number: 'ECO-DAL-250-DW',
    barcode: '6009812345001',
    is_active: true,
    created_at: '2025-01-18T10:00:00Z',
  },
];

const mockStockLevels: StockLevel[] = [
  // WH-1 (JHB Main)
  {
    id: 'lvl-1',
    warehouse_id: 'wh-1',
    stock_item_id: 'sku-1',
    quantity_on_hand: 28,
    quantity_reserved: 4,
    quantity_in_transit: 10,
    bin_location: 'A-04-02',
    last_counted_at: '2026-06-15T09:30:00Z',
    updated_at: '2026-07-01T12:00:00Z',
    stock_item: mockStockItems[0],
    warehouse: mockWarehouses[0],
  },
  {
    id: 'lvl-2',
    warehouse_id: 'wh-1',
    stock_item_id: 'sku-2',
    quantity_on_hand: 340,
    quantity_reserved: 50,
    quantity_in_transit: 0,
    bin_location: 'BULK-PALLET-08',
    last_counted_at: '2026-06-28T14:00:00Z',
    updated_at: '2026-07-02T10:00:00Z',
    stock_item: mockStockItems[1],
    warehouse: mockWarehouses[0],
  },
  {
    id: 'lvl-3',
    warehouse_id: 'wh-1',
    stock_item_id: 'sku-3',
    quantity_on_hand: 85,
    quantity_reserved: 10,
    quantity_in_transit: 0,
    bin_location: 'C-02-11',
    last_counted_at: '2026-06-20T11:00:00Z',
    updated_at: '2026-07-01T15:30:00Z',
    stock_item: mockStockItems[2],
    warehouse: mockWarehouses[0],
  },
  {
    id: 'lvl-4',
    warehouse_id: 'wh-1',
    stock_item_id: 'sku-4',
    quantity_on_hand: 12,
    quantity_reserved: 3,
    quantity_in_transit: 25,
    bin_location: 'B-09-04',
    last_counted_at: '2026-06-18T10:00:00Z',
    updated_at: '2026-07-03T08:00:00Z',
    stock_item: mockStockItems[3],
    warehouse: mockWarehouses[0],
  },
  {
    id: 'lvl-5',
    warehouse_id: 'wh-1',
    stock_item_id: 'sku-5',
    quantity_on_hand: 11,
    quantity_reserved: 2,
    quantity_in_transit: 0,
    bin_location: 'SECURE-LOCKER-3',
    last_counted_at: '2026-06-10T16:00:00Z',
    updated_at: '2026-06-30T14:00:00Z',
    stock_item: mockStockItems[4],
    warehouse: mockWarehouses[0],
  },
  {
    id: 'lvl-6',
    warehouse_id: 'wh-1',
    stock_item_id: 'sku-6',
    quantity_on_hand: 160,
    quantity_reserved: 20,
    quantity_in_transit: 0,
    bin_location: 'BULK-PALLET-12',
    last_counted_at: '2026-06-28T14:30:00Z',
    updated_at: '2026-07-02T11:00:00Z',
    stock_item: mockStockItems[5],
    warehouse: mockWarehouses[0],
  },
  {
    id: 'lvl-7',
    warehouse_id: 'wh-1',
    stock_item_id: 'sku-7',
    quantity_on_hand: 42,
    quantity_reserved: 8,
    quantity_in_transit: 0,
    bin_location: 'D-01-01',
    last_counted_at: '2026-06-25T09:00:00Z',
    updated_at: '2026-07-01T16:00:00Z',
    stock_item: mockStockItems[6],
    warehouse: mockWarehouses[0],
  },

  // WH-2 (CPT Tech Van Stock)
  {
    id: 'lvl-8',
    warehouse_id: 'wh-2',
    stock_item_id: 'sku-1',
    quantity_on_hand: 4,
    quantity_reserved: 1,
    quantity_in_transit: 0,
    bin_location: 'VAN-BOX-1',
    last_counted_at: '2026-07-01T08:00:00Z',
    updated_at: '2026-07-03T17:00:00Z',
    stock_item: mockStockItems[0],
    warehouse: mockWarehouses[1],
  },
  {
    id: 'lvl-9',
    warehouse_id: 'wh-2',
    stock_item_id: 'sku-3',
    quantity_on_hand: 6,
    quantity_reserved: 0,
    quantity_in_transit: 4,
    bin_location: 'VAN-SHELF-2',
    last_counted_at: '2026-07-01T08:00:00Z',
    updated_at: '2026-07-02T16:00:00Z',
    stock_item: mockStockItems[2],
    warehouse: mockWarehouses[1],
  },
  {
    id: 'lvl-10',
    warehouse_id: 'wh-2',
    stock_item_id: 'sku-4',
    quantity_on_hand: 2,
    quantity_reserved: 1,
    quantity_in_transit: 3,
    bin_location: 'VAN-BOX-3',
    last_counted_at: '2026-07-01T08:00:00Z',
    updated_at: '2026-07-03T12:00:00Z',
    stock_item: mockStockItems[3],
    warehouse: mockWarehouses[1],
  },
  {
    id: 'lvl-11',
    warehouse_id: 'wh-2',
    stock_item_id: 'sku-5',
    quantity_on_hand: 1,
    quantity_reserved: 0,
    quantity_in_transit: 0,
    bin_location: 'VAN-SECURE',
    last_counted_at: '2026-07-01T08:00:00Z',
    updated_at: '2026-07-01T18:00:00Z',
    stock_item: mockStockItems[4],
    warehouse: mockWarehouses[1],
  },

  // WH-3 (DUR Spares Depot)
  {
    id: 'lvl-12',
    warehouse_id: 'wh-3',
    stock_item_id: 'sku-1',
    quantity_on_hand: 8,
    quantity_reserved: 0,
    quantity_in_transit: 0,
    bin_location: 'DUR-A-12',
    last_counted_at: '2026-06-20T10:00:00Z',
    updated_at: '2026-06-29T14:00:00Z',
    stock_item: mockStockItems[0],
    warehouse: mockWarehouses[2],
  },
  {
    id: 'lvl-13',
    warehouse_id: 'wh-3',
    stock_item_id: 'sku-2',
    quantity_on_hand: 90,
    quantity_reserved: 15,
    quantity_in_transit: 0,
    bin_location: 'DUR-COFFEE-01',
    last_counted_at: '2026-06-20T10:30:00Z',
    updated_at: '2026-07-01T09:00:00Z',
    stock_item: mockStockItems[1],
    warehouse: mockWarehouses[2],
  },
  {
    id: 'lvl-14',
    warehouse_id: 'wh-3',
    stock_item_id: 'sku-4',
    quantity_on_hand: 6,
    quantity_reserved: 0,
    quantity_in_transit: 0,
    bin_location: 'DUR-B-04',
    last_counted_at: '2026-06-20T11:00:00Z',
    updated_at: '2026-06-28T15:00:00Z',
    stock_item: mockStockItems[3],
    warehouse: mockWarehouses[2],
  },
];

const mockTransfers: StockTransfer[] = [
  {
    id: 'tr-101',
    transfer_number: 'TR-2026-089',
    from_warehouse_id: 'wh-1',
    to_warehouse_id: 'wh-2',
    status: 'in_transit',
    requested_by: 'Johan Steyn (Technician)',
    approved_by: 'David Van Der Merwe (Whs Mgr)',
    dispatched_at: '2026-07-04T08:30:00Z',
    notes: 'Weekly van stock replenishment for CPT field service jobs.',
    created_at: '2026-07-03T14:20:00Z',
    from_warehouse: mockWarehouses[0],
    to_warehouse: mockWarehouses[1],
    items: [
      {
        id: 'tri-1',
        transfer_id: 'tr-101',
        stock_item_id: 'sku-3',
        quantity_requested: 4,
        quantity_shipped: 4,
        quantity_received: 0,
        stock_item: mockStockItems[2],
      },
      {
        id: 'tri-2',
        transfer_id: 'tr-101',
        stock_item_id: 'sku-4',
        quantity_requested: 3,
        quantity_shipped: 3,
        quantity_received: 0,
        stock_item: mockStockItems[3],
      },
    ],
  },
  {
    id: 'tr-102',
    transfer_number: 'TR-2026-090',
    from_warehouse_id: 'wh-1',
    to_warehouse_id: 'wh-3',
    status: 'approved',
    requested_by: 'Sipho Dlamini (DUR Depot Mgr)',
    approved_by: 'David Van Der Merwe (Whs Mgr)',
    notes: 'Urgent boiler sealing rings and filter cartridges needed for Durban hospitality clients.',
    created_at: '2026-07-04T16:00:00Z',
    from_warehouse: mockWarehouses[0],
    to_warehouse: mockWarehouses[2],
    items: [
      {
        id: 'tri-3',
        transfer_id: 'tr-102',
        stock_item_id: 'sku-1',
        quantity_requested: 10,
        quantity_shipped: 0,
        quantity_received: 0,
        stock_item: mockStockItems[0],
      },
    ],
  },
];

const mockStocktakes: Stocktake[] = [
  {
    id: 'st-1',
    stocktake_number: 'ST-2026-Q3',
    warehouse_id: 'wh-1',
    status: 'in_progress',
    start_date: '2026-07-05T07:00:00Z',
    performed_by: 'David Van Der Merwe & Team',
    notes: 'Quarterly full physical cycle count for JHB HQ Main Warehouse.',
    warehouse: mockWarehouses[0],
    items: [
      {
        id: 'sti-1',
        stocktake_id: 'st-1',
        stock_item_id: 'sku-1',
        system_quantity: 28,
        counted_quantity: 28,
        variance: 0,
        stock_item: mockStockItems[0],
      },
      {
        id: 'sti-2',
        stocktake_id: 'st-1',
        stock_item_id: 'sku-4',
        system_quantity: 12,
        counted_quantity: 11,
        variance: -1,
        variance_reason: 'Damaged carton in Bin B-09-04 written off',
        stock_item: mockStockItems[3],
      },
    ],
  },
];

const mockTransactions: StockTransaction[] = [
  {
    id: 'tx-1',
    transaction_date: '2026-07-04T08:30:00Z',
    transaction_type: 'stock_transfer_out',
    stock_item_id: 'sku-3',
    warehouse_id: 'wh-1',
    quantity_change: -4,
    unit_cost: 320,
    reference_number: 'TR-2026-089',
    notes: 'Dispatched to CPT Tech Van Stock (Johan)',
    performed_by: 'David Van Der Merwe',
    stock_item: mockStockItems[2],
    warehouse: mockWarehouses[0],
  },
  {
    id: 'tx-2',
    transaction_date: '2026-07-03T11:15:00Z',
    transaction_type: 'goods_receipt',
    stock_item_id: 'sku-2',
    warehouse_id: 'wh-1',
    quantity_change: 100,
    unit_cost: 280,
    reference_number: 'PO-DAL-9921',
    notes: 'Direct shipment from Dallmayr Roastery Munich arrived in perfect condition.',
    performed_by: 'David Van Der Merwe',
    stock_item: mockStockItems[1],
    warehouse: mockWarehouses[0],
  },
  {
    id: 'tx-3',
    transaction_date: '2026-07-02T15:40:00Z',
    transaction_type: 'job_issue',
    stock_item_id: 'sku-1',
    warehouse_id: 'wh-2',
    quantity_change: -1,
    unit_cost: 450,
    reference_number: 'JOB-2026-1402',
    notes: 'Installed during emergency boiler repair at V&A Waterfront Hotel.',
    performed_by: 'Johan Steyn',
    stock_item: mockStockItems[0],
    warehouse: mockWarehouses[1],
  },
];

// Local state persistence helpers for interactive mutations during live preview
let localWarehouses = [...mockWarehouses];
let localStockItems = [...mockStockItems];
let localStockLevels = [...mockStockLevels];
let localTransfers = [...mockTransfers];
let localStocktakes = [...mockStocktakes];
let localTransactions = [...mockTransactions];

export function useWarehouses(branchId?: string) {
  return useQuery({
    queryKey: ['warehouses', branchId],
    queryFn: async () => {
      try {
        let query = supabase().from('erp_warehouses').select('*').order('name');
        if (branchId && branchId !== 'all') {
          query = query.eq('branch_id', branchId);
        }
        const { data, error } = await query;
        if (error || !data || data.length === 0) {
          if (branchId && branchId !== 'all') {
            return localWarehouses.filter((w) => w.branch_id === branchId);
          }
          return localWarehouses;
        }
        return data as Warehouse[];
      } catch (e) {
        if (branchId && branchId !== 'all') {
          return localWarehouses.filter((w) => w.branch_id === branchId);
        }
        return localWarehouses;
      }
    },
  });
}

export function useStockItems(filters?: { category?: string; search?: string; active?: string }) {
  return useQuery({
    queryKey: ['stock_items', filters],
    queryFn: async () => {
      try {
        let query = supabase().from('erp_stock_items').select('*').order('sku');
        if (filters?.category && filters.category !== 'all') {
          query = query.eq('category', filters.category);
        }
        if (filters?.active && filters.active !== 'all') {
          query = query.eq('is_active', filters.active === 'true');
        }
        if (filters?.search) {
          const s = `%${filters.search}%`;
          query = query.or(`sku.ilike.${s},name.ilike.${s},supplier_part_number.ilike.${s}`);
        }
        const { data, error } = await query;
        if (error || !data || data.length === 0) {
          let res = [...localStockItems];
          if (filters?.category && filters.category !== 'all') {
            res = res.filter((i) => i.category === filters.category);
          }
          if (filters?.active && filters.active !== 'all') {
            res = res.filter((i) => i.is_active === (filters.active === 'true'));
          }
          if (filters?.search) {
            const q = filters.search.toLowerCase();
            res = res.filter(
              (i) =>
                i.sku.toLowerCase().includes(q) ||
                i.name.toLowerCase().includes(q) ||
                (i.supplier_part_number && i.supplier_part_number.toLowerCase().includes(q)) ||
                (i.description && i.description.toLowerCase().includes(q))
            );
          }
          return res;
        }
        return data as StockItem[];
      } catch (e) {
        let res = [...localStockItems];
        if (filters?.category && filters.category !== 'all') {
          res = res.filter((i) => i.category === filters.category);
        }
        if (filters?.search) {
          const q = filters.search.toLowerCase();
          res = res.filter((i) => i.sku.toLowerCase().includes(q) || i.name.toLowerCase().includes(q));
        }
        return res;
      }
    },
  });
}

export function useStockLevels(filters?: { warehouse_id?: string; low_stock_only?: boolean; search?: string }) {
  return useQuery({
    queryKey: ['stock_levels', filters],
    queryFn: async () => {
      try {
        let query = supabase()
          .from('erp_stock_levels')
          .select('*, stock_item:erp_stock_items(*), warehouse:erp_warehouses(*)')
          .order('quantity_on_hand', { ascending: true });

        if (filters?.warehouse_id && filters.warehouse_id !== 'all') {
          query = query.eq('warehouse_id', filters.warehouse_id);
        }

        const { data, error } = await query;
        if (error || !data || data.length === 0) {
          let res = [...localStockLevels];
          if (filters?.warehouse_id && filters.warehouse_id !== 'all') {
            res = res.filter((l) => l.warehouse_id === filters.warehouse_id);
          }
          if (filters?.low_stock_only) {
            res = res.filter((l) => {
              const min = l.stock_item?.min_reorder_level || 0;
              const available = l.quantity_on_hand - l.quantity_reserved;
              return available <= min;
            });
          }
          if (filters?.search) {
            const q = filters.search.toLowerCase();
            res = res.filter(
              (l) =>
                l.stock_item?.sku.toLowerCase().includes(q) ||
                l.stock_item?.name.toLowerCase().includes(q) ||
                (l.bin_location && l.bin_location.toLowerCase().includes(q))
            );
          }
          return res;
        }
        return data as StockLevel[];
      } catch (e) {
        let res = [...localStockLevels];
        if (filters?.warehouse_id && filters.warehouse_id !== 'all') {
          res = res.filter((l) => l.warehouse_id === filters.warehouse_id);
        }
        if (filters?.low_stock_only) {
          res = res.filter((l) => (l.quantity_on_hand - l.quantity_reserved) <= (l.stock_item?.min_reorder_level || 0));
        }
        if (filters?.search) {
          const q = filters.search.toLowerCase();
          res = res.filter((l) => l.stock_item?.sku.toLowerCase().includes(q) || l.stock_item?.name.toLowerCase().includes(q));
        }
        return res;
      }
    },
  });
}

export function useStockTransfers(filters?: { status?: string; warehouse_id?: string }) {
  return useQuery({
    queryKey: ['stock_transfers', filters],
    queryFn: async () => {
      try {
        let query = supabase()
          .from('erp_stock_transfers')
          .select('*, from_warehouse:erp_warehouses!from_warehouse_id(*), to_warehouse:erp_warehouses!to_warehouse_id(*)')
          .order('created_at', { ascending: false });

        if (filters?.status && filters.status !== 'all') {
          query = query.eq('status', filters.status);
        }

        const { data, error } = await query;
        if (error || !data || data.length === 0) {
          let res = [...localTransfers];
          if (filters?.status && filters.status !== 'all') {
            res = res.filter((t) => t.status === filters.status);
          }
          if (filters?.warehouse_id && filters.warehouse_id !== 'all') {
            res = res.filter((t) => t.from_warehouse_id === filters.warehouse_id || t.to_warehouse_id === filters.warehouse_id);
          }
          return res;
        }
        return data as StockTransfer[];
      } catch (e) {
        let res = [...localTransfers];
        if (filters?.status && filters.status !== 'all') {
          res = res.filter((t) => t.status === filters.status);
        }
        return res;
      }
    },
  });
}

export function useStocktakes(warehouseId?: string) {
  return useQuery({
    queryKey: ['stocktakes', warehouseId],
    queryFn: async () => {
      try {
        let query = supabase().from('erp_stocktakes').select('*, warehouse:erp_warehouses(*)').order('start_date', { ascending: false });
        if (warehouseId && warehouseId !== 'all') {
          query = query.eq('warehouse_id', warehouseId);
        }
        const { data, error } = await query;
        if (error || !data || data.length === 0) {
          if (warehouseId && warehouseId !== 'all') {
            return localStocktakes.filter((st) => st.warehouse_id === warehouseId);
          }
          return localStocktakes;
        }
        return data as Stocktake[];
      } catch (e) {
        if (warehouseId && warehouseId !== 'all') {
          return localStocktakes.filter((st) => st.warehouse_id === warehouseId);
        }
        return localStocktakes;
      }
    },
  });
}

export function useStockTransactions(filters?: { warehouse_id?: string; stock_item_id?: string }) {
  return useQuery({
    queryKey: ['stock_transactions', filters],
    queryFn: async () => {
      try {
        let query = supabase()
          .from('erp_stock_transactions')
          .select('*, stock_item:erp_stock_items(*), warehouse:erp_warehouses(*)')
          .order('transaction_date', { ascending: false });

        if (filters?.warehouse_id && filters.warehouse_id !== 'all') {
          query = query.eq('warehouse_id', filters.warehouse_id);
        }
        if (filters?.stock_item_id) {
          query = query.eq('stock_item_id', filters.stock_item_id);
        }
        const { data, error } = await query;
        if (error || !data || data.length === 0) {
          let res = [...localTransactions];
          if (filters?.warehouse_id && filters.warehouse_id !== 'all') {
            res = res.filter((tx) => tx.warehouse_id === filters.warehouse_id);
          }
          if (filters?.stock_item_id) {
            res = res.filter((tx) => tx.stock_item_id === filters.stock_item_id);
          }
          return res;
        }
        return data as StockTransaction[];
      } catch (e) {
        let res = [...localTransactions];
        if (filters?.warehouse_id && filters.warehouse_id !== 'all') {
          res = res.filter((tx) => tx.warehouse_id === filters.warehouse_id);
        }
        return res;
      }
    },
  });
}

// Mutations
export function useWarehouseMutations() {
  const queryClient = useQueryClient();

  const createStockItem = useMutation({
    mutationFn: async (newItem: Partial<StockItem>) => {
      try {
        const { data, error } = await supabase().from('erp_stock_items').insert(newItem).select().single();
        if (error) throw error;
        return data as StockItem;
      } catch (e) {
        const created: StockItem = {
          id: `sku-${Date.now()}`,
          sku: newItem.sku || `SKU-${Date.now()}`,
          name: newItem.name || 'New Stock SKU',
          category: newItem.category || 'spare_part',
          subcategory: newItem.subcategory || 'General Parts',
          description: newItem.description || '',
          unit_of_measure: newItem.unit_of_measure || 'each',
          min_reorder_level: newItem.min_reorder_level || 10,
          safety_stock_level: newItem.safety_stock_level || 5,
          target_stock_level: newItem.target_stock_level || 50,
          standard_cost: Number(newItem.standard_cost) || 100,
          selling_price: Number(newItem.selling_price) || 200,
          supplier_name: newItem.supplier_name || 'Dallmayr Supplier',
          supplier_part_number: newItem.supplier_part_number || '',
          barcode: newItem.barcode || '',
          is_active: true,
          created_at: new Date().toISOString(),
        };
        localStockItems.unshift(created);

        // create initial 0 stock level in main warehouse
        const initLevel: StockLevel = {
          id: `lvl-${Date.now()}`,
          warehouse_id: 'wh-1',
          stock_item_id: created.id,
          quantity_on_hand: 0,
          quantity_reserved: 0,
          quantity_in_transit: 0,
          bin_location: 'NEW-ARRIVALS',
          updated_at: new Date().toISOString(),
          stock_item: created,
          warehouse: mockWarehouses[0],
        };
        localStockLevels.unshift(initLevel);
        return created;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock_items'] });
      queryClient.invalidateQueries({ queryKey: ['stock_levels'] });
    },
  });

  const updateStockItem = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<StockItem> & { id: string }) => {
      try {
        const { data, error } = await supabase().from('erp_stock_items').update(updates).eq('id', id).select().single();
        if (error) throw error;
        return data as StockItem;
      } catch (e) {
        const idx = localStockItems.findIndex((i) => i.id === id);
        if (idx > -1) {
          localStockItems[idx] = { ...localStockItems[idx], ...updates };
          return localStockItems[idx];
        }
        throw new Error('Item not found');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock_items'] });
      queryClient.invalidateQueries({ queryKey: ['stock_levels'] });
    },
  });

  const adjustStockLevel = useMutation({
    mutationFn: async ({
      warehouseId,
      stockItemId,
      quantityChange,
      reason,
      binLocation,
      unitCost = 0,
    }: {
      warehouseId: string;
      stockItemId: string;
      quantityChange: number;
      reason: string;
      binLocation?: string;
      unitCost?: number;
    }) => {
      try {
        // Find existing level in mock
        const lvlIdx = localStockLevels.findIndex((l) => l.warehouse_id === warehouseId && l.stock_item_id === stockItemId);
        if (lvlIdx > -1) {
          localStockLevels[lvlIdx].quantity_on_hand += quantityChange;
          if (binLocation) localStockLevels[lvlIdx].bin_location = binLocation;
          localStockLevels[lvlIdx].updated_at = new Date().toISOString();
        } else {
          const item = localStockItems.find((i) => i.id === stockItemId);
          const wh = localWarehouses.find((w) => w.id === warehouseId);
          const newLevel: StockLevel = {
            id: `lvl-${Date.now()}`,
            warehouse_id: warehouseId,
            stock_item_id: stockItemId,
            quantity_on_hand: quantityChange > 0 ? quantityChange : 0,
            quantity_reserved: 0,
            quantity_in_transit: 0,
            bin_location: binLocation || 'RECV-01',
            updated_at: new Date().toISOString(),
            stock_item: item,
            warehouse: wh,
          };
          localStockLevels.push(newLevel);
        }

        // Add audit transaction
        const tx: StockTransaction = {
          id: `tx-${Date.now()}`,
          transaction_date: new Date().toISOString(),
          transaction_type: quantityChange >= 0 ? 'goods_receipt' : 'stocktake_adj',
          stock_item_id: stockItemId,
          warehouse_id: warehouseId,
          quantity_change: quantityChange,
          unit_cost: unitCost,
          reference_number: `ADJ-${Math.floor(1000 + Math.random() * 9000)}`,
          notes: reason,
          performed_by: 'Current Operator',
          stock_item: localStockItems.find((i) => i.id === stockItemId),
          warehouse: localWarehouses.find((w) => w.id === warehouseId),
        };
        localTransactions.unshift(tx);
        return true;
      } catch (e) {
        throw e;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock_levels'] });
      queryClient.invalidateQueries({ queryKey: ['stock_transactions'] });
    },
  });

  const createStockTransfer = useMutation({
    mutationFn: async ({
      fromWarehouseId,
      toWarehouseId,
      items,
      notes,
    }: {
      fromWarehouseId: string;
      toWarehouseId: string;
      items: { stock_item_id: string; quantity: number }[];
      notes?: string;
    }) => {
      const trNum = `TR-2026-${Math.floor(100 + Math.random() * 900)}`;
      const transferItems = items.map((it, idx) => ({
        id: `tri-${Date.now()}-${idx}`,
        transfer_id: `tr-${Date.now()}`,
        stock_item_id: it.stock_item_id,
        quantity_requested: it.quantity,
        quantity_shipped: it.quantity,
        quantity_received: 0,
        stock_item: localStockItems.find((sku) => sku.id === it.stock_item_id),
      }));

      const transferRecord: StockTransfer = {
        id: `tr-${Date.now()}`,
        transfer_number: trNum,
        from_warehouse_id: fromWarehouseId,
        to_warehouse_id: toWarehouseId,
        status: 'in_transit',
        requested_by: 'Current User',
        approved_by: 'Operations Dispatch',
        dispatched_at: new Date().toISOString(),
        notes: notes || 'Inter-warehouse inventory replenishment',
        created_at: new Date().toISOString(),
        from_warehouse: localWarehouses.find((w) => w.id === fromWarehouseId),
        to_warehouse: localWarehouses.find((w) => w.id === toWarehouseId),
        items: transferItems,
      };

      // Deduct from source warehouse
      items.forEach((it) => {
        const lvlIdx = localStockLevels.findIndex(
          (l) => l.warehouse_id === fromWarehouseId && l.stock_item_id === it.stock_item_id
        );
        if (lvlIdx > -1) {
          localStockLevels[lvlIdx].quantity_on_hand -= it.quantity;
          if (localStockLevels[lvlIdx].quantity_on_hand < 0) localStockLevels[lvlIdx].quantity_on_hand = 0;
        }
      });

      localTransfers.unshift(transferRecord);
      return transferRecord;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock_transfers'] });
      queryClient.invalidateQueries({ queryKey: ['stock_levels'] });
      queryClient.invalidateQueries({ queryKey: ['stock_transactions'] });
    },
  });

  const receiveStockTransfer = useMutation({
    mutationFn: async (transferId: string) => {
      const idx = localTransfers.findIndex((t) => t.id === transferId);
      if (idx > -1) {
        const transfer = localTransfers[idx];
        transfer.status = 'received';
        transfer.received_at = new Date().toISOString();

        // Add stock to destination warehouse
        transfer.items?.forEach((it) => {
          it.quantity_received = it.quantity_shipped;
          const destIdx = localStockLevels.findIndex(
            (l) => l.warehouse_id === transfer.to_warehouse_id && l.stock_item_id === it.stock_item_id
          );
          if (destIdx > -1) {
            localStockLevels[destIdx].quantity_on_hand += it.quantity_shipped;
          } else {
            localStockLevels.push({
              id: `lvl-${Date.now()}-${Math.random()}`,
              warehouse_id: transfer.to_warehouse_id,
              stock_item_id: it.stock_item_id,
              quantity_on_hand: it.quantity_shipped,
              quantity_reserved: 0,
              quantity_in_transit: 0,
              bin_location: 'VAN-SHELF',
              updated_at: new Date().toISOString(),
              stock_item: it.stock_item,
              warehouse: transfer.to_warehouse,
            });
          }
        });
        return transfer;
      }
      throw new Error('Transfer not found');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock_transfers'] });
      queryClient.invalidateQueries({ queryKey: ['stock_levels'] });
    },
  });

  return {
    createStockItem,
    updateStockItem,
    adjustStockLevel,
    createStockTransfer,
    receiveStockTransfer,
  };
}
