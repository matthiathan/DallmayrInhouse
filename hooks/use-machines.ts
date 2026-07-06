import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { Machine, EquipmentModel, MachineMovement, MachineInspection } from '@/types/machine';

export function useMachines(filters?: {
  branch_id?: string;
  search?: string;
  category?: string;
  status?: string;
  condition?: string;
  ownership_type?: string;
  customer_id?: string;
  model_id?: string;
  service_due?: boolean;
}) {
  return useQuery({
    queryKey: ['machines', filters],
    queryFn: async () => {
      let query = supabase()
        .from('erp_machines')
        .select('*, model:erp_equipment_models(*)')
        .order('asset_number', { ascending: true });

      if (filters?.branch_id && filters.branch_id !== 'all') {
        query = query.eq('branch_id', filters.branch_id);
      }
      if (filters?.category && filters.category !== 'all') {
        query = query.eq('category', filters.category);
      }
      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status);
      }
      if (filters?.condition && filters.condition !== 'all') {
        query = query.eq('condition', filters.condition);
      }
      if (filters?.ownership_type && filters.ownership_type !== 'all') {
        query = query.eq('ownership_type', filters.ownership_type);
      }
      if (filters?.customer_id && filters.customer_id !== 'all') {
        query = query.eq('customer_id', filters.customer_id);
      }
      if (filters?.model_id && filters.model_id !== 'all') {
        query = query.eq('model_id', filters.model_id);
      }
      if (filters?.service_due) {
        const today = new Date().toISOString().split('T')[0];
        query = query.lte('next_service_due_date', today);
      }
      if (filters?.search) {
        const s = `%${filters.search}%`;
        query = query.or(`asset_number.ilike.${s},serial_number.ilike.${s},qr_code.ilike.${s},name.ilike.${s}`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Machine[];
    },
  });
}

export function useMachine(id: string) {
  return useQuery({
    queryKey: ['machine', id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase()
        .from('erp_machines')
        .select('*, model:erp_equipment_models(*)')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as Machine;
    },
    enabled: !!id,
  });
}

export function useEquipmentModels(filters?: { category?: string; search?: string; active?: string }) {
  return useQuery({
    queryKey: ['equipment_models', filters],
    queryFn: async () => {
      let query = supabase().from('erp_equipment_models').select('*').order('manufacturer', { ascending: true });
      if (filters?.category && filters.category !== 'all') {
        query = query.eq('category', filters.category);
      }
      if (filters?.active && filters.active !== 'all') {
        query = query.eq('is_active', filters.active === 'true');
      }
      if (filters?.search) {
        const s = `%${filters.search}%`;
        query = query.or(`manufacturer.ilike.${s},model_name.ilike.${s},variant.ilike.${s}`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data as EquipmentModel[];
    },
  });
}

export function useMachineMutations() {
  const queryClient = useQueryClient();

  const createMachine = useMutation({
    mutationFn: async (newMachine: Partial<Machine>) => {
      const { data, error } = await supabase().from('erp_machines').insert(newMachine).select().single();
      if (error) throw error;
      return data as Machine;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['machines'] });
    },
  });

  const updateMachine = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Machine> & { id: string }) => {
      const { data, error } = await supabase().from('erp_machines').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data as Machine;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['machines'] });
      queryClient.invalidateQueries({ queryKey: ['machine', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['customer_machines'] });
    },
  });

  return { createMachine, updateMachine };
}

export function useEquipmentModelMutations() {
  const queryClient = useQueryClient();

  const createModel = useMutation({
    mutationFn: async (newModel: Partial<EquipmentModel>) => {
      const { data, error } = await supabase().from('erp_equipment_models').insert(newModel).select().single();
      if (error) throw error;
      return data as EquipmentModel;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment_models'] });
    },
  });

  const updateModel = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<EquipmentModel> & { id: string }) => {
      const { data, error } = await supabase().from('erp_equipment_models').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data as EquipmentModel;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment_models'] });
    },
  });

  return { createModel, updateModel };
}

// Movements and Inspections
export function useMachineMovements(machineId: string) {
  return useQuery({
    queryKey: ['machine_movements', machineId],
    queryFn: async () => {
      const { data, error } = await supabase()
        .from('erp_machine_movements')
        .select('*')
        .eq('machine_id', machineId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as MachineMovement[];
    },
    enabled: !!machineId,
  });
}

export function useMachineMovementMutations() {
  const queryClient = useQueryClient();

  const recordMovement = useMutation({
    mutationFn: async ({
      machineId,
      currentMachine,
      movementData,
    }: {
      machineId: string;
      currentMachine: Machine;
      movementData: Partial<MachineMovement>;
    }) => {
      // Step 1: Insert movement record first as required by contract
      const movementPayload = {
        ...movementData,
        machine_id: machineId,
        from_status: currentMachine.status,
        from_customer_id: currentMachine.customer_id,
        from_site_id: currentMachine.site_id,
        from_location_id: currentMachine.warehouse_location_id,
        from_branch_id: currentMachine.branch_id,
        performed_by: 'current_user',
      };

      const { data: moveRecord, error: moveError } = await supabase()
        .from('erp_machine_movements')
        .insert(movementPayload)
        .select()
        .single();

      if (moveError) throw moveError;

      // Step 2: Update machine state after movement record is created
      const machineUpdates: any = {
        status: movementData.to_status || currentMachine.status,
      };
      if (movementData.to_customer_id !== undefined) machineUpdates.customer_id = movementData.to_customer_id || null;
      if (movementData.to_site_id !== undefined) machineUpdates.site_id = movementData.to_site_id || null;
      if (movementData.to_location_id !== undefined) machineUpdates.warehouse_location_id = movementData.to_location_id || null;
      if (movementData.to_branch_id !== undefined) machineUpdates.branch_id = movementData.to_branch_id;
      if (movementData.meter_reading !== undefined && movementData.meter_reading !== null) {
        machineUpdates.meter_reading = movementData.meter_reading;
      }

      const { error: machineError } = await supabase()
        .from('erp_machines')
        .update(machineUpdates)
        .eq('id', machineId);

      if (machineError) throw machineError;

      return moveRecord as MachineMovement;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['machine_movements', variables.machineId] });
      queryClient.invalidateQueries({ queryKey: ['machine', variables.machineId] });
      queryClient.invalidateQueries({ queryKey: ['machines'] });
    },
  });

  return { recordMovement };
}

export function useMachineInspections(machineId: string) {
  return useQuery({
    queryKey: ['machine_inspections', machineId],
    queryFn: async () => {
      const { data, error } = await supabase()
        .from('erp_machine_inspections')
        .select('*')
        .eq('machine_id', machineId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as MachineInspection[];
    },
    enabled: !!machineId,
  });
}

export function useMachineInspectionMutations() {
  const queryClient = useQueryClient();

  const recordInspection = useMutation({
    mutationFn: async ({
      machineId,
      inspectionData,
    }: {
      machineId: string;
      inspectionData: Partial<MachineInspection>;
    }) => {
      const payload = {
        ...inspectionData,
        machine_id: machineId,
        inspected_by: 'current_user',
      };

      const { data, error } = await supabase()
        .from('erp_machine_inspections')
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data as MachineInspection;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['machine_inspections', variables.machineId] });
    },
  });

  return { recordInspection };
}
