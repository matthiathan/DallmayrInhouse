'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { siteSchema } from '@/lib/validations/customer';
import { Site } from '@/types/customer';
import { useSiteMutations } from '@/hooks/use-customers';
import { z } from 'zod';

type SiteFormValues = z.infer<typeof siteSchema>;

interface SiteFormProps {
  customerId: string;
  initialData?: Site;
  onSuccess: () => void;
  onCancel: () => void;
}

export function SiteForm({ customerId, initialData, onSuccess, onCancel }: SiteFormProps) {
  const { createSite, updateSite } = useSiteMutations();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SiteFormValues>({
    resolver: zodResolver(siteSchema),
    defaultValues: initialData ? {
      name: initialData.name,
      address_line_1: initialData.address_line_1,
      address_line_2: initialData.address_line_2 || '',
      city: initialData.city,
      postal_code: initialData.postal_code,
      gps_lat: initialData.gps_lat,
      gps_long: initialData.gps_long,
      operating_hours: initialData.operating_hours || '',
      delivery_hours: initialData.delivery_hours || '',
      access_instructions: initialData.access_instructions || '',
      security_instructions: initialData.security_instructions || '',
      parking_instructions: initialData.parking_instructions || '',
      service_instructions: initialData.service_instructions || '',
      delivery_instructions: initialData.delivery_instructions || '',
      route_area: initialData.route_area || '',
      is_primary: initialData.is_primary,
      is_active: initialData.is_active,
    } : {
      name: '',
      address_line_1: '',
      address_line_2: '',
      city: '',
      postal_code: '',
      gps_lat: undefined,
      gps_long: undefined,
      operating_hours: '08:00 - 17:00 Mon-Fri',
      delivery_hours: '08:30 - 16:30 Mon-Fri',
      access_instructions: '',
      security_instructions: '',
      parking_instructions: '',
      service_instructions: '',
      delivery_instructions: '',
      route_area: '',
      is_primary: false,
      is_active: true,
    },
  });

  const onSubmit = async (data: SiteFormValues) => {
    setErrorMsg(null);
    try {
      const payload = {
        ...data,
        customer_id: customerId, // Enforce customer ownership
        gps_lat: data.gps_lat ? Number(data.gps_lat) : undefined,
        gps_long: data.gps_long ? Number(data.gps_long) : undefined,
      };

      if (initialData) {
        await updateSite.mutateAsync({ id: initialData.id, ...payload });
      } else {
        await createSite.mutateAsync(payload);
      }
      onSuccess();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to save site.');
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
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Site Name / Location Identifier *</label>
          <input
            {...register('name')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. Head Office - Sandton"
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Address Line 1 *</label>
          <input
            {...register('address_line_1')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="Street address or unit number"
          />
          {errors.address_line_1 && <p className="mt-1 text-xs text-red-600">{errors.address_line_1.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Address Line 2</label>
          <input
            {...register('address_line_2')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="Suburb / Business Park"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">City *</label>
          <input
            {...register('city')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. Johannesburg"
          />
          {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Postal Code *</label>
          <input
            {...register('postal_code')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. 2196"
          />
          {errors.postal_code && <p className="mt-1 text-xs text-red-600">{errors.postal_code.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">GPS Latitude</label>
          <input
            {...register('gps_lat', { valueAsNumber: true })}
            type="number"
            step="any"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="-26.1076"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">GPS Longitude</label>
          <input
            {...register('gps_long', { valueAsNumber: true })}
            type="number"
            step="any"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="28.0567"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Operating Hours</label>
          <input
            {...register('operating_hours')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Delivery Hours</label>
          <input
            {...register('delivery_hours')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Route Area</label>
          <input
            {...register('route_area')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. Sandton North / Central"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 pt-2 border-t border-gray-100">
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase">Access Instructions</label>
          <textarea
            {...register('access_instructions')}
            rows={2}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-xs focus:border-yellow-600 focus:outline-none"
            placeholder="Gate codes, security boom instructions..."
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase">Security & Parking Instructions</label>
          <textarea
            {...register('security_instructions')}
            rows={2}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-xs focus:border-yellow-600 focus:outline-none"
            placeholder="Visitor parking bay numbers, ID check required..."
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase">Service Instructions</label>
          <textarea
            {...register('service_instructions')}
            rows={2}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-xs focus:border-yellow-600 focus:outline-none"
            placeholder="Report to facilities manager on arrival..."
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase">Delivery Instructions</label>
          <textarea
            {...register('delivery_instructions')}
            rows={2}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-xs focus:border-yellow-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-6 pt-2">
        <div className="flex items-center gap-2">
          <input
            {...register('is_primary')}
            type="checkbox"
            id="is_primary"
            className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
          />
          <label htmlFor="is_primary" className="text-sm font-medium text-gray-700">
            Primary Site
          </label>
        </div>

        <div className="flex items-center gap-2">
          <input
            {...register('is_active')}
            type="checkbox"
            id="site_is_active"
            className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
          />
          <label htmlFor="site_is_active" className="text-sm font-medium text-gray-700">
            Active Site
          </label>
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
          {isSubmitting ? 'Saving...' : initialData ? 'Update Site' : 'Create Site'}
        </button>
      </div>
    </form>
  );
}
