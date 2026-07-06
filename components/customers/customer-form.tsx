'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { customerSchema } from '@/lib/validations/customer';
import { Customer } from '@/types/customer';
import { useCustomerMutations } from '@/hooks/use-customers';
import { useBranch } from '@/components/layout/branch-provider';
import { z } from 'zod';

type CustomerFormValues = z.infer<typeof customerSchema>;

interface CustomerFormProps {
  initialData?: Customer;
  onSuccess: () => void;
  onCancel: () => void;
}

export function CustomerForm({ initialData, onSuccess, onCancel }: CustomerFormProps) {
  const { activeBranch } = useBranch();
  const { createCustomer, updateCustomer } = useCustomerMutations();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: initialData ? {
      customer_number: initialData.customer_number,
      name: initialData.name,
      trading_name: initialData.trading_name || '',
      vat_number: initialData.vat_number || '',
      email: initialData.email || '',
      phone: initialData.phone || '',
      account_status: initialData.account_status,
      is_active: initialData.is_active,
      branch_id: initialData.branch_id,
    } : {
      customer_number: '',
      name: '',
      trading_name: '',
      vat_number: '',
      email: '',
      phone: '',
      account_status: 'active',
      is_active: true,
      branch_id: activeBranch?.id || 'branch-1',
    },
  });

  const onSubmit = async (data: CustomerFormValues) => {
    setErrorMsg(null);
    try {
      if (initialData) {
        await updateCustomer.mutateAsync({ id: initialData.id, ...data });
      } else {
        await createCustomer.mutateAsync(data);
      }
      onSuccess();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to save customer. Please check if customer number is unique in this branch.');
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
          <label className="block text-sm font-medium text-gray-700">Branch ID *</label>
          <input
            {...register('branch_id')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. CPT or JHB"
          />
          {errors.branch_id && <p className="mt-1 text-xs text-red-600">{errors.branch_id.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Customer Number *</label>
          <input
            {...register('customer_number')}
            type="text"
            disabled={!!initialData}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm disabled:bg-gray-100 focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. C00102"
          />
          {errors.customer_number && <p className="mt-1 text-xs text-red-600">{errors.customer_number.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Customer Name *</label>
          <input
            {...register('name')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="Legal Name"
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Trading Name</label>
          <input
            {...register('trading_name')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="Trading As"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">VAT Number</label>
          <input
            {...register('vat_number')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Email Address</label>
          <input
            {...register('email')}
            type="email"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="billing@example.com"
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Phone</label>
          <input
            {...register('phone')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="+27 21 000 0000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Account Status *</label>
          <select
            {...register('account_status')}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          >
            <option value="prospect">Prospect</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2">
        <input
          {...register('is_active')}
          type="checkbox"
          id="is_active"
          className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
        />
        <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
          Active Account
        </label>
        {errors.is_active && <p className="ml-2 text-xs text-red-600">{errors.is_active.message}</p>}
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
          {isSubmitting ? 'Saving...' : initialData ? 'Update Customer' : 'Create Customer'}
        </button>
      </div>
    </form>
  );
}
