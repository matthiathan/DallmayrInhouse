'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useWarehouses } from '@/hooks/use-warehouse';
import { useBranch } from '@/components/layout/branch-provider';
import { Warehouse, WarehouseType } from '@/types/warehouse';
import { Modal } from '@/components/ui/modal';
import {
  Warehouse as WarehouseIcon,
  Truck,
  ShieldAlert,
  MapPin,
  Phone,
  User,
  Plus,
  Edit2,
  CheckCircle2,
  Building2,
} from 'lucide-react';

export function WarehouseList() {
  const { activeBranch } = useBranch();
  const { data: warehouses = [], isLoading, refetch } = useWarehouses();

  const [selectedType, setSelectedType] = useState('all');

  const filtered = warehouses.filter((w) => {
    if (selectedType !== 'all' && w.type !== selectedType) return false;
    return true;
  });

  const getTypeBadge = (type: WarehouseType) => {
    switch (type) {
      case 'main_warehouse':
        return { label: 'Main Distribution Center', color: 'bg-yellow-500/20 text-yellow-800 border-yellow-500/40', icon: WarehouseIcon };
      case 'van_stock':
        return { label: 'Field Technician Van Stock', color: 'bg-blue-500/20 text-blue-800 border-blue-500/40', icon: Truck };
      case 'spares_depot':
        return { label: 'Regional Spares & Refurb Bay', color: 'bg-purple-500/20 text-purple-800 border-purple-500/40', icon: Building2 };
      case 'quarantine':
        return { label: 'Quarantine & Inspection Bay', color: 'bg-red-500/20 text-red-800 border-red-500/40 font-bold', icon: ShieldAlert };
      default:
        return { label: type.replace('_', ' '), color: 'bg-gray-500/20 text-gray-800 border-gray-500/40', icon: WarehouseIcon };
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-gray-900 flex items-center gap-2">
            <WarehouseIcon className="h-5 w-5 text-yellow-600" />
            Warehouses, Storage Depots & Tech Van Stock
          </h2>
          <p className="text-xs text-gray-500">
            Manage physical inventory locations across national branches and mobile service vehicles.
          </p>
        </div>

        <button className="flex items-center gap-1.5 rounded bg-yellow-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-yellow-700">
          <Plus className="h-4 w-4" />
          Add Storage Location / Tech Van
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 border-b pb-3">
        {[
          { id: 'all', label: 'All Locations' },
          { id: 'main_warehouse', label: 'Main Distribution Centers' },
          { id: 'van_stock', label: 'Tech Van Stocks' },
          { id: 'spares_depot', label: 'Spares & Refurb Bays' },
          { id: 'quarantine', label: 'Quarantine Bays' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedType(tab.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              selectedType === tab.id
                ? 'bg-gray-900 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-lg shadow-sm">Loading storage locations...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white p-16 text-center">
          <WarehouseIcon className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <h3 className="text-base font-bold text-gray-900">No warehouse locations found</h3>
          <p className="mt-1 text-xs text-gray-500">Add distribution centers or mobile technician vans to start tracking inventory.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((wh) => {
            const badge = getTypeBadge(wh.type);
            const Icon = badge.icon;

            return (
              <div key={wh.id} className="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition hover:border-yellow-500">
                <div>
                  <div className="flex items-start justify-between border-b pb-3.5">
                    <div>
                      <span className={`inline-flex items-center gap-1 rounded border px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${badge.color}`}>
                        <Icon className="h-3 w-3" />
                        {badge.label}
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-gray-900 leading-tight flex items-center gap-2">
                        {wh.name}
                      </h3>
                      <span className="font-mono text-xs font-bold text-yellow-700 uppercase block mt-0.5">
                        Code: {wh.code}
                      </span>
                    </div>

                    <span className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600 uppercase">
                      Branch: {wh.branch_id}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs text-gray-600">
                    {wh.address && (
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-gray-400 mt-0.5" />
                        <span>{wh.address}</span>
                      </div>
                    )}
                    {wh.manager_name && (
                      <div className="flex items-center gap-2 font-medium text-gray-800">
                        <User className="h-4 w-4 shrink-0 text-gray-400" />
                        <span>Manager / Custodian: <strong className="text-gray-900">{wh.manager_name}</strong></span>
                      </div>
                    )}
                    {wh.contact_phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 shrink-0 text-gray-400" />
                        <span className="font-mono">{wh.contact_phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 border-t pt-3 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-green-700 font-bold">
                    <CheckCircle2 className="h-4 w-4" /> Active Status
                  </span>
                  <button className="text-yellow-700 font-bold hover:underline flex items-center gap-1">
                    <Edit2 className="h-3.5 w-3.5" /> Edit Location
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
