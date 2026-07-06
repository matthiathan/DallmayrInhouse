export type WarehouseType =
  | 'main_warehouse'
  | 'spares_depot'
  | 'van_stock'
  | 'quarantine'
  | 'refurbishment'
  | 'consignment';

export type StockCategory =
  | 'spare_part'
  | 'coffee_beans'
  | 'ingredients'
  | 'water_filter'
  | 'cleaning_supply'
  | 'cups_lids'
  | 'merchandising'
  | 'general';

export type UnitOfMeasure = 'each' | 'kg' | 'box' | 'liter' | 'pack' | 'set';

export type TransferStatus = 'draft' | 'requested' | 'approved' | 'in_transit' | 'received' | 'cancelled';

export type TransactionType =
  | 'goods_receipt'
  | 'stock_transfer_out'
  | 'stock_transfer_in'
  | 'job_issue'
  | 'stocktake_adj'
  | 'customer_return'
  | 'scrapped';

export type StocktakeStatus = 'in_progress' | 'under_review' | 'completed' | 'cancelled';

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  branch_id: string;
  type: WarehouseType;
  address?: string;
  manager_name?: string;
  contact_phone?: string;
  is_active: boolean;
  created_at: string;
}

export interface StockItem {
  id: string;
  sku: string;
  name: string;
  category: StockCategory;
  subcategory?: string;
  description?: string;
  unit_of_measure: UnitOfMeasure;
  min_reorder_level: number;
  safety_stock_level: number;
  target_stock_level: number;
  standard_cost: number;
  selling_price: number;
  supplier_name?: string;
  supplier_part_number?: string;
  barcode?: string;
  is_active: boolean;
  created_at: string;
}

export interface StockLevel {
  id: string;
  warehouse_id: string;
  stock_item_id: string;
  quantity_on_hand: number;
  quantity_reserved: number;
  quantity_in_transit: number;
  bin_location?: string;
  last_counted_at?: string;
  updated_at: string;
  stock_item?: StockItem;
  warehouse?: Warehouse;
}

export interface StockTransferItem {
  id: string;
  transfer_id: string;
  stock_item_id: string;
  quantity_requested: number;
  quantity_shipped: number;
  quantity_received: number;
  stock_item?: StockItem;
}

export interface StockTransfer {
  id: string;
  transfer_number: string;
  from_warehouse_id: string;
  to_warehouse_id: string;
  status: TransferStatus;
  requested_by: string;
  approved_by?: string;
  dispatched_at?: string;
  received_at?: string;
  notes?: string;
  created_at: string;
  items?: StockTransferItem[];
  from_warehouse?: Warehouse;
  to_warehouse?: Warehouse;
}

export interface StockTransaction {
  id: string;
  transaction_date: string;
  transaction_type: TransactionType;
  stock_item_id: string;
  warehouse_id: string;
  quantity_change: number;
  unit_cost: number;
  reference_number?: string;
  notes?: string;
  performed_by: string;
  stock_item?: StockItem;
  warehouse?: Warehouse;
}

export interface StocktakeItem {
  id: string;
  stocktake_id: string;
  stock_item_id: string;
  system_quantity: number;
  counted_quantity?: number;
  variance?: number;
  variance_reason?: string;
  stock_item?: StockItem;
}

export interface Stocktake {
  id: string;
  stocktake_number: string;
  warehouse_id: string;
  status: StocktakeStatus;
  start_date: string;
  completed_date?: string;
  performed_by: string;
  notes?: string;
  warehouse?: Warehouse;
  items?: StocktakeItem[];
}
