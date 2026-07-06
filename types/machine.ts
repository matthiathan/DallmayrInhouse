export type MachineStatus =
  | 'in_stock'
  | 'installed'
  | 'reserved'
  | 'in_transit'
  | 'in_service'
  | 'under_repair'
  | 'refurbishing'
  | 'decommissioned'
  | 'scrapped';

export type MachineCondition = 'new' | 'excellent' | 'good' | 'fair' | 'poor' | 'unserviceable';

export type OwnershipType = 'dallmayr_owned' | 'customer_owned' | 'rental' | 'loan' | 'lease';

export type EquipmentCategory = 'coffee' | 'vending' | 'water' | 'payment' | 'grinder' | 'other';

export interface EquipmentModel {
  id: string;
  manufacturer: string;
  model_name: string;
  variant?: string;
  category: EquipmentCategory;
  maintenance_interval_days?: number;
  maintenance_interval_months?: number;
  expected_life_years?: number;
  water_requirements?: string;
  electrical_requirements?: string;
  cleaning_requirements?: string;
  default_configuration?: string;
  is_active: boolean;
  created_at: string;
}

export interface Machine {
  id: string;
  branch_id: string;
  model_id: string;
  asset_number: string;
  serial_number?: string;
  qr_code?: string;
  name: string;
  category: EquipmentCategory;
  status: MachineStatus;
  condition: MachineCondition;
  ownership_type: OwnershipType;
  customer_id?: string;
  site_id?: string;
  contract_id?: string;
  warehouse_location_id?: string;
  warranty_end_date?: string;
  last_service_date?: string;
  next_service_due_date?: string;
  meter_reading?: number;
  is_active: boolean;
  created_at: string;
  // Expanded join properties
  model?: EquipmentModel;
}

export interface MachineMovement {
  id: string;
  machine_id: string;
  movement_type:
    | 'receiving'
    | 'warehouse_movement'
    | 'reservation'
    | 'installation'
    | 'site_transfer'
    | 'branch_transfer'
    | 'collection'
    | 'return'
    | 'refurbishment'
    | 'decommissioning'
    | 'scrapping';
  from_status?: MachineStatus;
  to_status: MachineStatus;
  from_customer_id?: string;
  to_customer_id?: string;
  from_site_id?: string;
  to_site_id?: string;
  from_location_id?: string;
  to_location_id?: string;
  from_branch_id?: string;
  to_branch_id?: string;
  meter_reading?: number;
  performed_by?: string;
  notes?: string;
  created_at: string;
}

export interface MachineInspection {
  id: string;
  machine_id: string;
  inspection_type:
    | 'receiving'
    | 'pre_installation'
    | 'installation'
    | 'service'
    | 'collection'
    | 'refurbishment'
    | 'decommission';
  result: 'pass' | 'fail' | 'conditional';
  checklist_data?: string; // JSON string or text summary
  notes?: string;
  inspected_by?: string;
  photo_url_1?: string;
  photo_url_2?: string;
  created_at: string;
}

export interface ContractMachine {
  id: string;
  contract_id: string;
  machine_id: string;
  start_date: string;
  end_date?: string;
  is_active: boolean;
  created_at: string;
}
