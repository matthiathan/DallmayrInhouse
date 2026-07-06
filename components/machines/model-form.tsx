'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { equipmentModelSchema } from '@/lib/validations/machine';
import { EquipmentModel } from '@/types/machine';
import { useEquipmentModelMutations } from '@/hooks/use-machines';
import { z } from 'zod';

type ModelFormValues = z.infer<typeof equipmentModelSchema>;

interface ModelFormProps {
  initialData?: EquipmentModel;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ModelForm({ initialData, onSuccess, onCancel }: ModelFormProps) {
  const { createModel, updateModel } = useEquipmentModelMutations();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ModelFormValues>({
    resolver: zodResolver(equipmentModelSchema),
    defaultValues: initialData ? {
      manufacturer: initialData.manufacturer,
      model_name: initialData.model_name,
      variant: initialData.variant || '',
      category: initialData.category,
      maintenance_interval_days: initialData.maintenance_interval_days,
      maintenance_interval_months: initialData.maintenance_interval_months,
      expected_life_years: initialData.expected_life_years,
      water_requirements: initialData.water_requirements || '',
      electrical_requirements: initialData.electrical_requirements || '',
      cleaning_requirements: initialData.cleaning_requirements || '',
      default_configuration: initialData.default_configuration || '',
      is_active: initialData.is_active,
    } : {
      manufacturer: 'WMF',
      model_name: '',
      variant: '',
      category: 'coffee',
      maintenance_interval_days: 180,
      maintenance_interval_months: 6,
      expected_life_years: 5,
      water_requirements: 'Filtered mains connection, min 2.0 bar',
      electrical_requirements: '230V / 50Hz single phase 16A',
      cleaning_requirements: 'Daily chemical tablet wash, weekly milk system clean',
      default_configuration: 'Standard bean hopper + instant chocolate + fresh milk steam wand',
      is_active: true,
    },
  });

  const onSubmit = async (data: ModelFormValues) => {
    setErrorMsg(null);
    try {
      const payload = {
        ...data,
        maintenance_interval_days: data.maintenance_interval_days ? Number(data.maintenance_interval_days) : undefined,
        maintenance_interval_months: data.maintenance_interval_months ? Number(data.maintenance_interval_months) : undefined,
        expected_life_years: data.expected_life_years ? Number(data.expected_life_years) : undefined,
      };

      if (initialData) {
        await updateModel.mutateAsync({ id: initialData.id, ...payload });
      } else {
        await createModel.mutateAsync(payload);
      }
      onSuccess();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to save equipment model.');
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
          <label className="block text-sm font-medium text-gray-700">Manufacturer *</label>
          <input
            {...register('manufacturer')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. WMF, Schaerer, Franke"
          />
          {errors.manufacturer && <p className="mt-1 text-xs text-red-600">{errors.manufacturer.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Model Name *</label>
          <input
            {...register('model_name')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. 5000 S+"
          />
          {errors.model_name && <p className="mt-1 text-xs text-red-600">{errors.model_name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Variant / Edition</label>
          <input
            {...register('variant')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. Dynamic Milk (DM)"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Category *</label>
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
          <label className="block text-sm font-medium text-gray-700">Maintenance Interval (Days)</label>
          <input
            {...register('maintenance_interval_days', { valueAsNumber: true })}
            type="number"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="180"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Maintenance Interval (Months)</label>
          <input
            {...register('maintenance_interval_months', { valueAsNumber: true })}
            type="number"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="6"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Expected Life (Years)</label>
          <input
            {...register('expected_life_years', { valueAsNumber: true })}
            type="number"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="5"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Water Requirements</label>
          <input
            {...register('water_requirements')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Electrical Requirements</label>
          <input
            {...register('electrical_requirements')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 pt-2 border-t border-gray-100">
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase">Cleaning Requirements</label>
          <textarea
            {...register('cleaning_requirements')}
            rows={2}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-xs focus:border-yellow-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase">Default Configuration Template</label>
          <textarea
            {...register('default_configuration')}
            rows={2}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-xs focus:border-yellow-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2">
        <input
          {...register('is_active')}
          type="checkbox"
          id="model_is_active"
          className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
        />
        <label htmlFor="model_is_active" className="text-sm font-medium text-gray-700">
          Active Model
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
          {isSubmitting ? 'Saving...' : initialData ? 'Update Model' : 'Create Model'}
        </button>
      </div>
    </form>
  );
}
