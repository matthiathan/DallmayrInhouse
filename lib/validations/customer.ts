import { z } from 'zod';

export const customerSchema = z.object({
  customer_number: z.string().min(1, 'Customer number is required'),
  name: z.string().min(1, 'Customer name is required'),
  trading_name: z.string().optional(),
  vat_number: z.string().optional(),
  email: z.string().email('Invalid email formatting').optional().or(z.literal('')),
  phone: z.string().optional(),
  account_status: z.enum(['prospect', 'active', 'suspended', 'archived']),
  is_active: z.boolean(),
  branch_id: z.string().min(1, 'Branch is required'),
}).refine(data => {
  if (data.account_status === 'archived' && data.is_active) {
    return false;
  }
  return true;
}, {
  message: 'Archived customers cannot be marked active',
  path: ['is_active'],
});

export const siteSchema = z.object({
  name: z.string().min(1, 'Site name is required'),
  address_line_1: z.string().min(1, 'Address line 1 is required'),
  address_line_2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  postal_code: z.string().min(1, 'Postal code is required'),
  gps_lat: z.number().optional(),
  gps_long: z.number().optional(),
  operating_hours: z.string().optional(),
  delivery_hours: z.string().optional(),
  access_instructions: z.string().optional(),
  security_instructions: z.string().optional(),
  parking_instructions: z.string().optional(),
  service_instructions: z.string().optional(),
  delivery_instructions: z.string().optional(),
  route_area: z.string().optional(),
  is_primary: z.boolean(),
  is_active: z.boolean(),
});

export const contactSchema = z.object({
  full_name: z.string().min(1, 'Full name is required'),
  job_title: z.string().optional(),
  phone: z.string().optional(),
  mobile: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  preferred_communication_method: z.enum(['email', 'phone', 'mobile', 'sms']).optional(),
  contact_role: z.string().optional(),
  site_id: z.string().optional(),
  is_primary: z.boolean(),
  is_active: z.boolean(),
});

export const contractSchema = z.object({
  contract_number: z.string().min(1, 'Contract number is required'),
  status: z.enum(['draft', 'active', 'expired', 'terminated']),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  contract_type: z.string().min(1, 'Contract type is required'),
  agreement_type: z.string().optional(),
  sla_response_hours: z.number().min(0).optional(),
  labour_entitlement: z.boolean(),
  travel_entitlement: z.boolean(),
  parts_entitlement: z.boolean(),
  maintenance_entitlement: z.boolean(),
  warranty_override: z.boolean(),
  site_id: z.string().optional(),
});
