export interface Customer {
  id: string;
  branch_id: string;
  customer_number: string;
  name: string;
  trading_name?: string;
  vat_number?: string;
  email?: string;
  phone?: string;
  account_status: 'prospect' | 'active' | 'suspended' | 'archived';
  is_active: boolean;
  created_at: string;
}

export interface Site {
  id: string;
  customer_id: string;
  name: string;
  address_line_1: string;
  address_line_2?: string;
  city: string;
  postal_code: string;
  gps_lat?: number;
  gps_long?: number;
  operating_hours?: string;
  delivery_hours?: string;
  access_instructions?: string;
  security_instructions?: string;
  parking_instructions?: string;
  service_instructions?: string;
  delivery_instructions?: string;
  route_area?: string;
  is_primary: boolean;
  is_active: boolean;
  created_at?: string;
}

export interface Contact {
  id: string;
  customer_id: string;
  site_id?: string;
  full_name: string;
  job_title?: string;
  phone?: string;
  mobile?: string;
  email?: string;
  preferred_communication_method?: 'email' | 'phone' | 'mobile' | 'sms';
  contact_role?: string;
  is_primary: boolean;
  is_active: boolean;
  created_at?: string;
}

export interface Contract {
  id: string;
  customer_id: string;
  site_id?: string;
  contract_number: string;
  status: 'draft' | 'active' | 'expired' | 'terminated';
  start_date: string;
  end_date: string;
  contract_type: string;
  agreement_type?: string;
  sla_response_hours?: number;
  labour_entitlement?: boolean;
  travel_entitlement?: boolean;
  parts_entitlement?: boolean;
  maintenance_entitlement?: boolean;
  warranty_override?: boolean;
  created_at?: string;
}

export interface MachineSummary {
  id: string;
  asset_number: string;
  serial_number?: string;
  name: string;
  status: string;
  site_id?: string;
  contract_id?: string;
}

export interface OrderSummary {
  id: string;
  order_number: string;
  order_type: string;
  priority: string;
  status: string;
  requested_date: string;
  created_at: string;
}

export interface DeliverySummary {
  id: string;
  delivery_number: string;
  status: string;
  delivery_date: string;
  created_at: string;
}

export interface ServiceJobSummary {
  id: string;
  job_number: string;
  service_type: string;
  status: string;
  priority: string;
  created_at: string;
}

export interface Attachment {
  id: string;
  record_type: string;
  record_id: string;
  file_name: string;
  file_path: string;
  file_size?: number;
  content_type?: string;
  uploaded_by?: string;
  created_at: string;
}

export interface Comment {
  id: string;
  record_type: string;
  record_id: string;
  author_id: string;
  content: string;
  created_at: string;
}

