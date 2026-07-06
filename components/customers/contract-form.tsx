'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contractSchema } from '@/lib/validations/customer';
import { Contract, Site } from '@/types/customer';
import { useContractMutations } from '@/hooks/use-customers';
import { z } from 'zod';

type ContractFormValues = z.infer<typeof contractSchema>;

interface ContractFormProps {
  customerId: string;
  sites: Site[];
  initialData?: Contract;
  onSuccess: () => void;
  onCancel: () => void;
}

function getInitialContractValues(initialData?: Partial<Contract>): Partial<ContractFormValues> {
  if (initialData) {
    return {
      contract_number: initialData.contract_number,
      status: initialData.status as any,
      start_date: initialData.start_date ? initialData.start_date.split('T')[0] : '',
      end_date: initialData.end_date ? initialData.end_date.split('T')[0] : '',
      contract_type: initialData.contract_type,
      agreement_type: initialData.agreement_type || '',
      sla_response_hours: initialData.sla_response_hours,
      labour_entitlement: initialData.labour_entitlement || false,
      travel_entitlement: initialData.travel_entitlement || false,
      parts_entitlement: initialData.parts_entitlement || false,
      maintenance_entitlement: initialData.maintenance_entitlement || false,
      warranty_override: initialData.warranty_override || false,
      site_id: initialData.site_id || '',
    };
  }
  const now = Date.now();
  return {
    contract_number: `CTR-${Math.floor(10000 + Math.random() * 90000)}`,
    status: 'active',
    start_date: new Date(now).toISOString().split('T')[0],
    end_date: new Date(now + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    contract_type: 'Comprehensive Service & Maintenance',
    agreement_type: 'Standard SLA Gold',
    sla_response_hours: 4,
    labour_entitlement: true,
    travel_entitlement: true,
    parts_entitlement: false,
    maintenance_entitlement: true,
    warranty_override: false,
    site_id: '',
  };
}

export function ContractForm({ customerId, sites, initialData, onSuccess, onCancel }: ContractFormProps) {
  const { createContract, updateContract } = useContractMutations();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContractFormValues>({
    resolver: zodResolver(contractSchema),
    defaultValues: getInitialContractValues(initialData),
  });

  const onSubmit = async (data: ContractFormValues) => {
    setErrorMsg(null);
    try {
      const payload = {
        ...data,
        customer_id: customerId,
        site_id: data.site_id && data.site_id !== '' ? data.site_id : undefined,
        sla_response_hours: data.sla_response_hours ? Number(data.sla_response_hours) : undefined,
      };

      if (initialData) {
        await updateContract.mutateAsync({ id: initialData.id, ...payload });
      } else {
        await createContract.mutateAsync(payload);
      }
      onSuccess();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to save contract.');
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
          <label className="block text-sm font-medium text-gray-700">Contract Number *</label>
          <input
            {...register('contract_number')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. CTR-10045"
          />
          {errors.contract_number && <p className="mt-1 text-xs text-red-600">{errors.contract_number.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Status *</label>
          <select
            {...register('status')}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          >
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="terminated">Terminated</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Start Date *</label>
          <input
            {...register('start_date')}
            type="date"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          />
          {errors.start_date && <p className="mt-1 text-xs text-red-600">{errors.start_date.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">End Date *</label>
          <input
            {...register('end_date')}
            type="date"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          />
          {errors.end_date && <p className="mt-1 text-xs text-red-600">{errors.end_date.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Contract Type *</label>
          <input
            {...register('contract_type')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. Comprehensive Service & Maintenance"
          />
          {errors.contract_type && <p className="mt-1 text-xs text-red-600">{errors.contract_type.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Agreement Type</label>
          <input
            {...register('agreement_type')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. Gold SLA / Rental Agreement"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">SLA Response Hours</label>
          <input
            {...register('sla_response_hours', { valueAsNumber: true })}
            type="number"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="4"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Linked Site (Optional)</label>
          <select
            {...register('site_id')}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          >
            <option value="">-- Customer-wide (All Sites) --</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.city})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-lg bg-gray-50 p-4 border border-gray-200">
        <div className="text-xs font-semibold text-gray-700 uppercase mb-3">Service & Maintenance Entitlements</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <div className="flex items-center gap-2">
            <input
              {...register('labour_entitlement')}
              type="checkbox"
              id="labour_entitlement"
              className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
            />
            <label htmlFor="labour_entitlement" className="text-sm text-gray-700">
              Labour Covered
            </label>
          </div>

          <div className="flex items-center gap-2">
            <input
              {...register('travel_entitlement')}
              type="checkbox"
              id="travel_entitlement"
              className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
            />
            <label htmlFor="travel_entitlement" className="text-sm text-gray-700">
              Travel Covered
            </label>
          </div>

          <div className="flex items-center gap-2">
            <input
              {...register('parts_entitlement')}
              type="checkbox"
              id="parts_entitlement"
              className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
            />
            <label htmlFor="parts_entitlement" className="text-sm text-gray-700">
              Parts Included
            </label>
          </div>

          <div className="flex items-center gap-2">
            <input
              {...register('maintenance_entitlement')}
              type="checkbox"
              id="maintenance_entitlement"
              className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
            />
            <label htmlFor="maintenance_entitlement" className="text-sm text-gray-700">
              Preventive Maint.
            </label>
          </div>

          <div className="flex items-center gap-2">
            <input
              {...register('warranty_override')}
              type="checkbox"
              id="warranty_override"
              className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
            />
            <label htmlFor="warranty_override" className="text-sm text-gray-700 font-medium text-amber-700">
              Warranty Override
            </label>
          </div>
        </div>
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
          {isSubmitting ? 'Saving...' : initialData ? 'Update Contract' : 'Create Contract'}
        </button>
      </div>
    </form>
  );
}
