'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { machineSchema } from '@/lib/validations/machine';
import { Machine } from '@/types/machine';
import { useMachineMutations, useEquipmentModels } from '@/hooks/use-machines';
import { useCustomers } from '@/hooks/use-customers';
import { useBranch } from '@/components/layout/branch-provider';
import { z } from 'zod';

type MachineFormValues = z.infer<typeof machineSchema>;

interface MachineFormProps {
  initialData?: Machine;
  onSuccess: () => void;
  onCancel: () => void;
}

function getInitialMachineValues(initialData?: Partial<Machine>, activeBranchId?: string, firstModelId?: string): Partial<MachineFormValues> {
  if (initialData) {
    return {
      branch_id: initialData.branch_id,
      model_id: initialData.model_id,
      asset_number: initialData.asset_number,
      serial_number: initialData.serial_number || '',
      qr_code: initialData.qr_code || '',
      name: initialData.name,
      category: initialData.category as any,
      status: initialData.status as any,
      condition: initialData.condition as any,
      ownership_type: initialData.ownership_type as any,
      customer_id: initialData.customer_id || '',
      site_id: initialData.site_id || '',
      contract_id: initialData.contract_id || '',
      warehouse_location_id: initialData.warehouse_location_id || '',
      warranty_end_date: initialData.warranty_end_date ? initialData.warranty_end_date.split('T')[0] : '',
      last_service_date: initialData.last_service_date ? initialData.last_service_date.split('T')[0] : '',
      next_service_due_date: initialData.next_service_due_date ? initialData.next_service_due_date.split('T')[0] : '',
      meter_reading: initialData.meter_reading,
      is_active: initialData.is_active,
    };
  }
  const now = Date.now();
  return {
    branch_id: activeBranchId || 'branch-1',
    model_id: firstModelId || '',
    asset_number: `AST-${Math.floor(100000 + Math.random() * 900000)}`,
    serial_number: '',
    qr_code: '',
    name: 'WMF 5000 S+ Coffee System',
    category: 'coffee',
    status: 'in_stock',
    condition: 'new',
    ownership_type: 'dallmayr_owned',
    customer_id: '',
    site_id: '',
    contract_id: '',
    warehouse_location_id: 'WH-MAIN-SEC-1',
    warranty_end_date: new Date(now + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    last_service_date: new Date(now).toISOString().split('T')[0],
    next_service_due_date: new Date(now + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    meter_reading: 0,
    is_active: true,
  };
}

export function MachineForm({ initialData, onSuccess, onCancel }: MachineFormProps) {
  const { activeBranch } = useBranch();
  const { createMachine, updateMachine } = useMachineMutations();
  const { data: models = [] } = useEquipmentModels();
  const { data: customers = [] } = useCustomers();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<MachineFormValues>({
    resolver: zodResolver(machineSchema),
    defaultValues: getInitialMachineValues(initialData, activeBranch?.id, models[0]?.id),
  });

  const onSubmit = async (data: MachineFormValues) => {
    setErrorMsg(null);
    try {
      const payload = {
        ...data,
        serial_number: data.serial_number && data.serial_number !== '' ? data.serial_number : undefined,
        qr_code: data.qr_code && data.qr_code !== '' ? data.qr_code : undefined,
        customer_id: data.customer_id && data.customer_id !== '' ? data.customer_id : undefined,
        site_id: data.site_id && data.site_id !== '' ? data.site_id : undefined,
        contract_id: data.contract_id && data.contract_id !== '' ? data.contract_id : undefined,
        warehouse_location_id: data.warehouse_location_id && data.warehouse_location_id !== '' ? data.warehouse_location_id : undefined,
        meter_reading: data.meter_reading ? Number(data.meter_reading) : undefined,
      };

      if (initialData) {
        await updateMachine.mutateAsync({ id: initialData.id, ...payload });
      } else {
        await createMachine.mutateAsync(payload);
      }
      onSuccess();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to save machine. Please check if Asset Number, Serial Number, or QR Code is already used.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {errorMsg && (
        <div className="rounded bg-red-100 p-3 text-sm text-red-800 border border-red-200">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Branch Jurisdiction *</label>
          <input
            {...register('branch_id')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. branch-1 or JHB"
          />
          {errors.branch_id && <p className="mt-1 text-xs text-red-600">{errors.branch_id.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Equipment Model *</label>
          <select
            {...register('model_id')}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          >
            <option value="">-- Select Equipment Model --</option>
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.manufacturer} - {m.model_name} ({m.category})
              </option>
            ))}
          </select>
          {errors.model_id && <p className="mt-1 text-xs text-red-600">{errors.model_id.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Asset Number * (Unique)</label>
          <input
            {...register('asset_number')}
            type="text"
            disabled={!!initialData}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm disabled:bg-gray-100 focus:border-yellow-600 focus:outline-none font-mono"
            placeholder="e.g. AST-100234"
          />
          {errors.asset_number && <p className="mt-1 text-xs text-red-600">{errors.asset_number.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Machine Display Name *</label>
          <input
            {...register('name')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. WMF 5000 S+ Coffee System"
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Serial Number (Optional, Unique)</label>
          <input
            {...register('serial_number')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none font-mono"
            placeholder="e.g. SN-89872364-WMF"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">QR / Barcode Tag (Optional, Unique)</label>
          <input
            {...register('qr_code')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none font-mono"
            placeholder="e.g. QR-DAL-00981"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Equipment Category *</label>
          <select
            {...register('category')}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          >
            <option value="coffee">Coffee Machine</option>
            <option value="vending">Vending Equipment</option>
            <option value="water">Water Dispenser / Filter</option>
            <option value="payment">Payment Terminal / Telemetry</option>
            <option value="grinder">Commercial Grinder</option>
            <option value="other">Other Asset</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Status * (Exact DB Status)</label>
          <select
            {...register('status')}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none capitalize font-semibold"
          >
            <option value="in_stock">In Stock</option>
            <option value="installed">Installed</option>
            <option value="reserved">Reserved</option>
            <option value="in_transit">In Transit</option>
            <option value="in_service">In Service</option>
            <option value="under_repair">Under Repair</option>
            <option value="refurbishing">Refurbishing</option>
            <option value="decommissioned">Decommissioned</option>
            <option value="scrapped">Scrapped</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Physical Condition *</label>
          <select
            {...register('condition')}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none capitalize"
          >
            <option value="new">New</option>
            <option value="excellent">Excellent</option>
            <option value="good">Good</option>
            <option value="fair">Fair</option>
            <option value="poor">Poor</option>
            <option value="unserviceable">Unserviceable</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Ownership Type *</label>
          <select
            {...register('ownership_type')}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none capitalize"
          >
            <option value="dallmayr_owned">Dallmayr Owned</option>
            <option value="customer_owned">Customer Owned</option>
            <option value="rental">Rental Asset</option>
            <option value="loan">Loan Unit</option>
            <option value="lease">Lease Agreement</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Assigned Customer (Optional)</label>
          <select
            {...register('customer_id')}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          >
            <option value="">-- No Assigned Customer --</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.customer_number} - {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Warehouse Location ID (If in warehouse)</label>
          <input
            {...register('warehouse_location_id')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none font-mono"
            placeholder="e.g. WH-MAIN-SEC-1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Meter Reading (Cups / Cycles)</label>
          <input
            {...register('meter_reading', { valueAsNumber: true })}
            type="number"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none font-mono font-bold"
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Warranty End Date</label>
          <input
            {...register('warranty_end_date')}
            type="date"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Last Service Date</label>
          <input
            {...register('last_service_date')}
            type="date"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Next Service Due Date</label>
          <input
            {...register('next_service_due_date')}
            type="date"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none font-medium text-amber-700"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2">
        <input
          {...register('is_active')}
          type="checkbox"
          id="machine_is_active"
          className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
        />
        <label htmlFor="machine_is_active" className="text-sm font-medium text-gray-700">
          Active Machine in Asset Register
        </label>
      </div>

      <div className="flex justify-end gap-3 border-t pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-yellow-600 px-4 py-2 text-sm font-medium text-white hover:bg-yellow-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Saving...' : initialData ? 'Update Machine' : 'Create Machine'}
        </button>
      </div>
    </form>
  );
}
