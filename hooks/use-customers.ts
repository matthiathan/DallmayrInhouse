import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { Customer, Site, Contact, Contract, MachineSummary, OrderSummary, DeliverySummary, ServiceJobSummary, Attachment, Comment } from '@/types/customer';

export function useCustomers(filters?: { branch_id?: string; search?: string; status?: string; active?: string }) {
  return useQuery({
    queryKey: ['customers', filters],
    queryFn: async () => {
      let query = supabase().from('erp_customer_accounts').select('*').order('customer_number', { ascending: true });
      if (filters?.branch_id && filters.branch_id !== 'all') {
        query = query.eq('branch_id', filters.branch_id);
      }
      if (filters?.status && filters.status !== 'all') {
        query = query.eq('account_status', filters.status);
      }
      if (filters?.active && filters.active !== 'all') {
        query = query.eq('is_active', filters.active === 'true');
      }
      if (filters?.search) {
        const s = `%${filters.search}%`;
        query = query.or(`customer_number.ilike.${s},name.ilike.${s},trading_name.ilike.${s},email.ilike.${s},phone.ilike.${s},vat_number.ilike.${s}`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data as Customer[];
    },
  });
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: ['customer', id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase().from('erp_customer_accounts').select('*').eq('id', id).single();
      if (error) throw error;
      return data as Customer;
    },
    enabled: !!id,
  });
}

export function useCustomerMutations() {
  const queryClient = useQueryClient();

  const createCustomer = useMutation({
    mutationFn: async (newCustomer: Partial<Customer>) => {
      const { data, error } = await supabase().from('erp_customer_accounts').insert(newCustomer).select().single();
      if (error) throw error;
      return data as Customer;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });

  const updateCustomer = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Customer> & { id: string }) => {
      const { data, error } = await supabase().from('erp_customer_accounts').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data as Customer;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer', variables.id] });
    },
  });

  const archiveCustomer = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase().from('erp_customer_accounts').update({ account_status: 'archived', is_active: false }).eq('id', id).select().single();
      if (error) throw error;
      return data as Customer;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer', id] });
    },
  });

  return { createCustomer, updateCustomer, archiveCustomer };
}

// Sites hooks
export function useCustomerSites(customerId: string) {
  return useQuery({
    queryKey: ['sites', customerId],
    queryFn: async () => {
      const { data, error } = await supabase().from('erp_sites').select('*').eq('customer_id', customerId).order('name', { ascending: true });
      if (error) throw error;
      return data as Site[];
    },
    enabled: !!customerId,
  });
}

export function useSiteMutations() {
  const queryClient = useQueryClient();

  const createSite = useMutation({
    mutationFn: async (newSite: Partial<Site>) => {
      const { data, error } = await supabase().from('erp_sites').insert(newSite).select().single();
      if (error) throw error;
      return data as Site;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['sites', variables.customer_id] });
    },
  });

  const updateSite = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Site> & { id: string }) => {
      const { data, error } = await supabase().from('erp_sites').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data as Site;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['sites', variables.customer_id] });
    },
  });

  return { createSite, updateSite };
}

// Contacts hooks
export function useCustomerContacts(customerId: string) {
  return useQuery({
    queryKey: ['contacts', customerId],
    queryFn: async () => {
      const { data, error } = await supabase().from('erp_contacts').select('*').eq('customer_id', customerId).order('full_name', { ascending: true });
      if (error) throw error;
      return data as Contact[];
    },
    enabled: !!customerId,
  });
}

export function useContactMutations() {
  const queryClient = useQueryClient();

  const createContact = useMutation({
    mutationFn: async (newContact: Partial<Contact>) => {
      const { data, error } = await supabase().from('erp_contacts').insert(newContact).select().single();
      if (error) throw error;
      return data as Contact;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['contacts', variables.customer_id] });
    },
  });

  const updateContact = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Contact> & { id: string }) => {
      const { data, error } = await supabase().from('erp_contacts').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data as Contact;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['contacts', variables.customer_id] });
    },
  });

  return { createContact, updateContact };
}

// Contracts hooks
export function useCustomerContracts(customerId: string) {
  return useQuery({
    queryKey: ['contracts', customerId],
    queryFn: async () => {
      const { data, error } = await supabase().from('erp_customer_contracts').select('*').eq('customer_id', customerId).order('start_date', { ascending: false });
      if (error) throw error;
      return data as Contract[];
    },
    enabled: !!customerId,
  });
}

export function useContractMutations() {
  const queryClient = useQueryClient();

  const createContract = useMutation({
    mutationFn: async (newContract: Partial<Contract>) => {
      const { data, error } = await supabase().from('erp_customer_contracts').insert(newContract).select().single();
      if (error) throw error;
      return data as Contract;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['contracts', variables.customer_id] });
    },
  });

  const updateContract = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Contract> & { id: string }) => {
      const { data, error } = await supabase().from('erp_customer_contracts').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data as Contract;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['contracts', variables.customer_id] });
    },
  });

  return { createContract, updateContract };
}

// 360 View Related Hooks
export function useCustomerMachines(customerId: string) {
  return useQuery({
    queryKey: ['customer_machines', customerId],
    queryFn: async () => {
      const { data, error } = await supabase().from('erp_machines').select('id, asset_number, serial_number, name, status, site_id, contract_id').eq('customer_id', customerId);
      if (error) throw error;
      return data as MachineSummary[];
    },
    enabled: !!customerId,
  });
}

export function useCustomerOrders(customerId: string) {
  return useQuery({
    queryKey: ['customer_orders', customerId],
    queryFn: async () => {
      const { data, error } = await supabase().from('erp_sales_orders').select('id, order_number, order_type, priority, status, requested_date, created_at').eq('customer_id', customerId).order('created_at', { ascending: false });
      if (error) throw error;
      return data as OrderSummary[];
    },
    enabled: !!customerId,
  });
}

export function useCustomerDeliveries(customerId: string) {
  return useQuery({
    queryKey: ['customer_deliveries', customerId],
    queryFn: async () => {
      const { data, error } = await supabase().from('erp_deliveries').select('id, delivery_number, status, delivery_date, created_at').eq('customer_id', customerId).order('created_at', { ascending: false });
      if (error) throw error;
      return data as DeliverySummary[];
    },
    enabled: !!customerId,
  });
}

export function useCustomerServiceJobs(customerId: string) {
  return useQuery({
    queryKey: ['customer_service_jobs', customerId],
    queryFn: async () => {
      const { data, error } = await supabase().from('erp_service_jobs').select('id, job_number, service_type, status, priority, created_at').eq('customer_id', customerId).order('created_at', { ascending: false });
      if (error) throw error;
      return data as ServiceJobSummary[];
    },
    enabled: !!customerId,
  });
}

export function useCustomerAttachments(customerId: string) {
  return useQuery({
    queryKey: ['attachments', 'customer', customerId],
    queryFn: async () => {
      const { data, error } = await supabase().from('erp_attachments').select('*').eq('record_type', 'customer').eq('record_id', customerId).order('created_at', { ascending: false });
      if (error) throw error;
      return data as Attachment[];
    },
    enabled: !!customerId,
  });
}

export function useCustomerComments(customerId: string) {
  return useQuery({
    queryKey: ['comments', 'customer', customerId],
    queryFn: async () => {
      const { data, error } = await supabase().from('erp_comments').select('*').eq('record_type', 'customer').eq('record_id', customerId).order('created_at', { ascending: false });
      if (error) throw error;
      return data as Comment[];
    },
    enabled: !!customerId,
  });
}

