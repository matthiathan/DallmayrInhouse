'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useEquipmentModels } from '@/hooks/use-machines';
import { Modal } from '@/components/ui/modal';
import { ModelForm } from '@/components/machines/model-form';
import { EquipmentModel } from '@/types/machine';
import { Settings2, Plus, ArrowLeft, Search, Edit2, CheckCircle2, ShieldCheck, Wrench, RefreshCw } from 'lucide-react';

export function ModelList() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [activeFilter, setActiveFilter] = useState('all');

  const { data: models = [], isLoading, error, refetch } = useEquipmentModels({
    category: categoryFilter,
    search: search ? search : undefined,
    active: activeFilter,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState<EquipmentModel | undefined>(undefined);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/machines')}
            className="rounded-full bg-gray-100 p-2 text-gray-600 hover:bg-gray-200"
            title="Back to Machine Register"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 flex items-center gap-2">
              <Settings2 className="h-6 w-6 text-yellow-600" />
              Equipment Model Administration
            </h1>
            <p className="text-sm text-gray-500">
              Manage manufacturer specifications, maintenance intervals, and default engineering configurations.
            </p>
          </div>
        </div>

        <button
          onClick={() => { setSelectedModel(undefined); setIsModalOpen(true); }}
          className="flex items-center gap-1.5 rounded bg-yellow-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-yellow-700"
        >
          <Plus className="h-4 w-4" />
          Add New Equipment Model
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Manufacturer, Model Name, or Variant..."
            className="w-full rounded-md border border-gray-300 pl-9 pr-4 py-2 text-sm focus:border-yellow-600 focus:outline-none focus:ring-1 focus:ring-yellow-600"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="coffee">Coffee Machine</option>
            <option value="vending">Vending Equipment</option>
            <option value="water">Water Dispenser</option>
            <option value="payment">Payment Terminal</option>
            <option value="grinder">Grinder</option>
            <option value="other">Other Asset</option>
          </select>

          <select
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value)}
            className="rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="true">Active Models</option>
            <option value="false">Archived / Inactive</option>
          </select>

          <button
            onClick={() => refetch()}
            className="flex items-center gap-1.5 rounded border border-gray-300 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Model Table */}
      {isLoading ? (
        <div className="rounded-lg bg-white p-12 text-center text-gray-500 shadow-sm">Loading Equipment Models...</div>
      ) : error ? (
        <div className="rounded-lg bg-red-50 p-6 text-center text-red-800 border border-red-200">
          Error loading models: {(error as any)?.message}
        </div>
      ) : models.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white p-16 text-center">
          <Settings2 className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <h3 className="text-base font-bold text-gray-900">No equipment models found</h3>
          <p className="mt-1 text-sm text-gray-500">Add WMF, Schaerer, Franke, or payment models to standardize machine specifications.</p>
          <button
            onClick={() => { setSelectedModel(undefined); setIsModalOpen(true); }}
            className="mt-4 rounded bg-yellow-600 px-4 py-2 text-sm font-semibold text-white hover:bg-yellow-700"
          >
            Create First Model
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {models.map((model) => (
            <div key={model.id} className="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition hover:border-yellow-500">
              <div>
                <div className="flex items-start justify-between border-b pb-3">
                  <div>
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-bold uppercase text-gray-700">
                      {model.category}
                    </span>
                    <h3 className="mt-1 text-lg font-bold text-gray-900">
                      {model.manufacturer} <span className="text-yellow-700">{model.model_name}</span>
                    </h3>
                    {model.variant && <p className="text-xs font-semibold text-gray-500">Variant: {model.variant}</p>}
                  </div>
                  <div className="flex items-center gap-1">
                    {!model.is_active && (
                      <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">Inactive</span>
                    )}
                    <button
                      onClick={() => { setSelectedModel(model); setIsModalOpen(true); }}
                      className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      title="Edit Model"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 space-y-2 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-500">Maintenance Interval:</span>
                    <span className="font-bold text-gray-800">
                      {model.maintenance_interval_days || 180} Days ({model.maintenance_interval_months || 6} mo)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-500">Expected Life:</span>
                    <span className="font-bold text-gray-800">{model.expected_life_years || 5} Years</span>
                  </div>

                  {(model.water_requirements || model.electrical_requirements) && (
                    <div className="mt-2 rounded bg-gray-50 p-2 border border-gray-100 space-y-1">
                      {model.water_requirements && <p><strong className="text-gray-700">Water:</strong> {model.water_requirements}</p>}
                      {model.electrical_requirements && <p><strong className="text-gray-700">Power:</strong> {model.electrical_requirements}</p>}
                    </div>
                  )}

                  {model.cleaning_requirements && (
                    <div className="mt-1 text-[11px] text-gray-500">
                      <strong className="text-gray-700">Cleaning:</strong> {model.cleaning_requirements}
                    </div>
                  )}
                </div>
              </div>

              {model.default_configuration && (
                <div className="mt-4 border-t pt-2 text-[11px] text-gray-500">
                  <span className="font-semibold text-gray-700 block">Default Configuration:</span>
                  <p className="italic bg-yellow-50/50 p-1.5 rounded text-gray-700 border border-yellow-100 mt-0.5">
                    &quot;{model.default_configuration}&quot;
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedModel ? 'Edit Equipment Model Specifications' : 'Create New Equipment Model'}
      >
        <ModelForm
          initialData={selectedModel}
          onSuccess={() => { setIsModalOpen(false); refetch(); }}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
