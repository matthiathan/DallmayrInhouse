'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { machineMovementSchema } from '@/lib/validations/machine';
import { Machine } from '@/types/machine';
import { useMachineMovementMutations } from '@/hooks/use-machines';
import { useCustomers, useCustomerSites } from '@/hooks/use-customers';
import { z } from 'zod';

type MovementFormValues = z.infer<typeof machineMovementSchema>;

interface MovementFormProps {
  machine: Machine;
  onSuccess: () => void;
  onCancel: () => void;
}

export function MovementForm({ machine, onSuccess, onCancel }: MovementFormProps) {
  const { recordMovement } = useMachineMovementMutations();
  const { data: customers = [] } = useCustomers();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(machine.customer_id || '');
  const { data: sites = [] } = useCustomerSites(selectedCustomerId);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<MovementFormValues>({
    resolver: zodResolver(machineMovementSchema),
    defaultValues: {
      movement_type: 'warehouse_movement',
      to_status: machine.status,
      to_customer_id: machine.customer_id || '',
      to_site_id: machine.site_id || '',
      to_location_id: machine.warehouse_location_id || '',
      to_branch_id: machine.branch_id,
      meter_reading: machine.meter_reading || 0,
      notes: '',
    },
  });

  const watchMovementType = watch('movement_type');

  // Auto-suggest target status when movement type changes
  const handleMovementTypeChange = (type: any) => {
    setValue('movement_type', type);
    if (type === 'receiving') setValue('to_status', 'in_stock');
    if (type === 'warehouse_movement') setValue('to_status', 'in_stock');
    if (type === 'reservation') setValue('to_status', 'reserved');
    if (type === 'installation') setValue('to_status', 'installed');
    if (type === 'site_transfer') setValue('to_status', 'installed');
    if (type === 'branch_transfer') setValue('to_status', 'in_transit');
    if (type === 'collection') setValue('to_status', 'in_stock');
    if (type === 'return') setValue('to_status', 'in_stock');
    if (type === 'refurbishment') setValue('to_status', 'refurbishing');
    if (type === 'decommissioning') setValue('to_status', 'decommissioned');
    if (type === 'scrapping') setValue('to_status', 'scrapped');
  };

  const onSubmit = async (data: MovementFormValues) => {
    setErrorMsg(null);
    try {
      await recordMovement.mutateAsync({
        machineId: machine.id,
        currentMachine: machine,
        movementData: {
          ...data,
          meter_reading: data.meter_reading ? Number(data.meter_reading) : undefined,
          to_customer_id: data.to_customer_id && data.to_customer_id !== '' ? data.to_customer_id : undefined,
          to_site_id: data.to_site_id && data.to_site_id !== '' ? data.to_site_id : undefined,
          to_location_id: data.to_location_id && data.to_location_id !== '' ? data.to_location_id : undefined,
        },
      });
      onSuccess();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to record movement.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {errorMsg && (
        <div className="rounded bg-red-100 p-3 text-sm text-red-800 border border-red-200">
          {errorMsg}
        </div>
      )}

      <div className="rounded bg-gray-50 p-3 text-xs text-gray-700 border border-gray-200 flex justify-between items-center">
        <div>
          <span className="font-bold">Current Machine:</span> {machine.asset_number} — {machine.name}
        </div>
        <div className="font-semibold uppercase text-yellow-800 bg-yellow-100 px-2 py-0.5 rounded">
          Status: {machine.status}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Movement Workflow Type *</label>
          <select
            value={watchMovementType}
            onChange={(e) => handleMovementTypeChange(e.target.value)}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none font-medium text-gray-900"
          >
            <option value="receiving">Receiving (From Supplier)</option>
            <option value="warehouse_movement">Warehouse Internal Movement</option>
            <option value="reservation">Reservation (For Customer Order)</option>
            <option value="installation">Installation (At Customer Site)</option>
            <option value="site_transfer">Site Transfer (Between Sites)</option>
            <option value="branch_transfer">Branch Transfer (Inter-branch)</option>
            <option value="collection">Collection (From Customer)</option>
            <option value="return">Return (To Stock / Supplier)</option>
            <option value="refurbishment">Refurbishment (Workshop)</option>
            <option value="decommissioning">Decommissioning</option>
            <option value="scrapping">Scrapping / Disposal</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">New Target Status *</label>
          <select
            {...register('to_status')}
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
          <label className="block text-sm font-medium text-gray-700">Target Customer (If applicable)</label>
          <select
            {...register('to_customer_id')}
            onChange={(e) => {
              setValue('to_customer_id', e.target.value);
              setSelectedCustomerId(e.target.value);
              setValue('to_site_id', '');
            }}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          >
            <option value="">-- No Customer Assigned / In Warehouse --</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.customer_number} - {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Target Customer Site</label>
          <select
            {...register('to_site_id')}
            disabled={!selectedCustomerId || selectedCustomerId === ''}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none disabled:bg-gray-100"
          >
            <option value="">-- Select Site --</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.city})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Target Warehouse Location</label>
          <input
            {...register('to_location_id')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none font-mono"
            placeholder="e.g. WH-MAIN-SEC-1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Target Branch Jurisdiction</label>
          <input
            {...register('to_branch_id')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. branch-1 or CPT"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Current Meter Reading (Cups / Cycles)</label>
          <input
            {...register('meter_reading', { valueAsNumber: true })}
            type="number"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none font-mono font-bold text-gray-900"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Movement Notes / Authorization Details</label>
        <textarea
          {...register('notes')}
          rows={3}
          className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          placeholder="Enter reason for transfer, waybill number, technician notes, etc."
        />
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
          {isSubmitting ? 'Recording...' : 'Confirm Movement & Update Asset'}
        </button>
      </div>
    </form>
  );
}
