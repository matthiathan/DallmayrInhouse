'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactSchema } from '@/lib/validations/customer';
import { Contact, Site } from '@/types/customer';
import { useContactMutations } from '@/hooks/use-customers';
import { z } from 'zod';

type ContactFormValues = z.infer<typeof contactSchema>;

interface ContactFormProps {
  customerId: string;
  sites: Site[];
  initialData?: Contact;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ContactForm({ customerId, sites, initialData, onSuccess, onCancel }: ContactFormProps) {
  const { createContact, updateContact } = useContactMutations();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: initialData ? {
      full_name: initialData.full_name,
      job_title: initialData.job_title || '',
      phone: initialData.phone || '',
      mobile: initialData.mobile || '',
      email: initialData.email || '',
      preferred_communication_method: initialData.preferred_communication_method || 'email',
      contact_role: initialData.contact_role || '',
      site_id: initialData.site_id || '',
      is_primary: initialData.is_primary,
      is_active: initialData.is_active,
    } : {
      full_name: '',
      job_title: '',
      phone: '',
      mobile: '',
      email: '',
      preferred_communication_method: 'email',
      contact_role: 'Operations / Facilities',
      site_id: '',
      is_primary: false,
      is_active: true,
    },
  });

  const onSubmit = async (data: ContactFormValues) => {
    setErrorMsg(null);
    try {
      const payload = {
        ...data,
        customer_id: customerId,
        site_id: data.site_id && data.site_id !== '' ? data.site_id : undefined,
      };

      if (initialData) {
        await updateContact.mutateAsync({ id: initialData.id, ...payload });
      } else {
        await createContact.mutateAsync(payload);
      }
      onSuccess();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to save contact.');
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
          <label className="block text-sm font-medium text-gray-700">Full Name *</label>
          <input
            {...register('full_name')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. Sipho Dlamini"
          />
          {errors.full_name && <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Job Title</label>
          <input
            {...register('job_title')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. Facilities Manager"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Email Address</label>
          <input
            {...register('email')}
            type="email"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="sipho@example.com"
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Mobile Phone</label>
          <input
            {...register('mobile')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="+27 82 000 0000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Landline Phone</label>
          <input
            {...register('phone')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="+27 11 000 0000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Preferred Communication</label>
          <select
            {...register('preferred_communication_method')}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          >
            <option value="email">Email</option>
            <option value="phone">Phone Call</option>
            <option value="mobile">Mobile / WhatsApp</option>
            <option value="sms">SMS</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Contact Role</label>
          <input
            {...register('contact_role')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. Billing, Technical, Operations"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Associated Site (Optional)</label>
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

      <div className="flex items-center gap-6 pt-2">
        <div className="flex items-center gap-2">
          <input
            {...register('is_primary')}
            type="checkbox"
            id="contact_is_primary"
            className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
          />
          <label htmlFor="contact_is_primary" className="text-sm font-medium text-gray-700">
            Primary Contact
          </label>
        </div>

        <div className="flex items-center gap-2">
          <input
            {...register('is_active')}
            type="checkbox"
            id="contact_is_active"
            className="h-4 w-4 rounded border border-gray-300 text-yellow-600 focus:ring-yellow-500"
          />
          <label htmlFor="contact_is_active" className="text-sm font-medium text-gray-700">
            Active Contact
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
          {isSubmitting ? 'Saving...' : initialData ? 'Update Contact' : 'Create Contact'}
        </button>
      </div>
    </form>
  );
}
