'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMachines, useEquipmentModels } from '@/hooks/use-machines';
import { useCustomers, useCustomerSites } from '@/hooks/use-customers';
import { useBranch } from '@/components/layout/branch-provider';
import { Modal } from '@/components/ui/modal';
import { MachineForm } from '@/components/machines/machine-form';
import { QrScannerModal } from '@/components/machines/qr-scanner-modal';
import { Machine } from '@/types/machine';
import {
  Wrench,
  Search,
  Filter,
  Plus,
  QrCode,
  Edit2,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Settings2,
  RefreshCw,
  Eye,
} from 'lucide-react';

export function MachineList() {
  const router = useRouter();
  const { activeBranch } = useBranch();

  // Filter States
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState(activeBranch?.id || 'all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [conditionFilter, setConditionFilter] = useState('all');
  const [ownershipFilter, setOwnershipFilter] = useState('all');
  const [customerFilter, setCustomerFilter] = useState('all');
  const [modelFilter, setModelFilter] = useState('all');
  const [serviceDueOnly, setServiceDueOnly] = useState(false);

  const { data: machines = [], isLoading, error, refetch } = useMachines({
    branch_id: branchFilter,
    search: search ? search : undefined,
    category: categoryFilter,
    status: statusFilter,
    condition: conditionFilter,
    ownership_type: ownershipFilter,
    customer_id: customerFilter,
    model_id: modelFilter,
    service_due: serviceDueOnly ? true : undefined,
  });

  const { data: models = [] } = useEquipmentModels();
  const { data: customers = [] } = useCustomers();

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedMachine, setSelectedMachine] = useState<Machine | undefined>(undefined);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [qrMatchError, setQrMatchError] = useState<string | null>(null);

  // QR Scan exact-match lookup
  const handleQrScanExactMatch = (decodedText: string) => {
    setQrMatchError(null);
    const exactMatch = machines.find(
      (m) =>
        m.asset_number.toLowerCase() === decodedText.toLowerCase() ||
        (m.serial_number && m.serial_number.toLowerCase() === decodedText.toLowerCase()) ||
        (m.qr_code && m.qr_code.toLowerCase() === decodedText.toLowerCase())
    );

    if (exactMatch) {
      router.push(`/machines/${exactMatch.id}`);
    } else {
      setQrMatchError(`No exact match found in register for scanned code: "${decodedText}". QR lookups require strict exact matching.`);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in_stock':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'installed':
        return 'bg-green-100 text-green-800 border-green-200 font-bold';
      case 'reserved':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'in_transit':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'in_service':
        return 'bg-yellow-100 text-yellow-900 border-yellow-300 font-bold';
      case 'under_repair':
        return 'bg-red-100 text-red-800 border-red-200 font-bold';
      case 'refurbishing':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'decommissioned':
        return 'bg-gray-200 text-gray-800 border-gray-300';
      case 'scrapped':
        return 'bg-gray-800 text-white border-gray-900';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 flex items-center gap-2">
            <Wrench className="h-6 w-6 text-yellow-600" />
            Machine & Asset Register
          </h1>
          <p className="text-sm text-gray-500">
            Dallmayr coffee machines, vending systems, telemetry units, and commercial equipment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => router.push('/machines/models')}
            className="flex items-center gap-1.5 rounded border border-gray-300 bg-white px-3.5 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
          >
            <Settings2 className="h-4 w-4 text-gray-500" />
            Equipment Models
          </button>
          <button
            onClick={() => setIsQrOpen(true)}
            className="flex items-center gap-1.5 rounded bg-gray-900 px-3.5 py-2 text-sm font-semibold text-yellow-400 shadow-sm hover:bg-gray-800"
          >
            <QrCode className="h-4 w-4" />
            Scan QR Code
          </button>
          <button
            onClick={() => { setSelectedMachine(undefined); setIsCreateOpen(true); }}
            className="flex items-center gap-1.5 rounded bg-yellow-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-yellow-700"
          >
            <Plus className="h-4 w-4" />
            New Machine Asset
          </button>
        </div>
      </div>

      {/* QR Match Error Notification */}
      {qrMatchError && (
        <div className="flex items-center justify-between rounded-lg bg-red-50 p-4 text-sm text-red-800 border border-red-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <span>{qrMatchError}</span>
          </div>
          <button onClick={() => setQrMatchError(null)} className="text-xs font-bold underline hover:text-red-900">
            Dismiss
          </button>
        </div>
      )}

      {/* Search and Filters Bar */}
      <div className="space-y-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Asset No, Serial No, QR Code, Name, Model..."
              className="w-full rounded-md border border-gray-300 pl-9 pr-4 py-2 text-sm focus:border-yellow-600 focus:outline-none focus:ring-1 focus:ring-yellow-600 font-mono"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => refetch()}
              className="flex items-center gap-1.5 rounded border border-gray-300 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100"
              title="Refresh Register"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <button
              onClick={() => {
                setSearch('');
                setBranchFilter('all');
                setCategoryFilter('all');
                setStatusFilter('all');
                setConditionFilter('all');
                setOwnershipFilter('all');
                setCustomerFilter('all');
                setModelFilter('all');
                setServiceDueOnly(false);
              }}
              className="text-xs text-gray-500 hover:text-gray-900 underline px-1"
            >
              Reset Filters
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7 pt-2 border-t border-gray-100 text-xs">
          <div>
            <label className="block text-gray-500 font-medium mb-1">Branch</label>
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="w-full rounded border border-gray-300 p-1.5 focus:border-yellow-600 focus:outline-none"
            >
              <option value="all">All Branches</option>
              <option value="branch-1">branch-1 (HQ)</option>
              <option value="branch-2">branch-2</option>
              <option value="branch-3">branch-3</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-500 font-medium mb-1">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded border border-gray-300 p-1.5 focus:border-yellow-600 focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="coffee">Coffee Machine</option>
              <option value="vending">Vending Equipment</option>
              <option value="water">Water Dispenser</option>
              <option value="payment">Payment Terminal</option>
              <option value="grinder">Grinder</option>
              <option value="other">Other Asset</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-500 font-medium mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded border border-gray-300 p-1.5 focus:border-yellow-600 focus:outline-none capitalize"
            >
              <option value="all">All Statuses</option>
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
            <label className="block text-gray-500 font-medium mb-1">Condition</label>
            <select
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value)}
              className="w-full rounded border border-gray-300 p-1.5 focus:border-yellow-600 focus:outline-none capitalize"
            >
              <option value="all">All Conditions</option>
              <option value="new">New</option>
              <option value="excellent">Excellent</option>
              <option value="good">Good</option>
              <option value="fair">Fair</option>
              <option value="poor">Poor</option>
              <option value="unserviceable">Unserviceable</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-500 font-medium mb-1">Ownership</label>
            <select
              value={ownershipFilter}
              onChange={(e) => setOwnershipFilter(e.target.value)}
              className="w-full rounded border border-gray-300 p-1.5 focus:border-yellow-600 focus:outline-none"
            >
              <option value="all">All Ownership</option>
              <option value="dallmayr_owned">Dallmayr Owned</option>
              <option value="customer_owned">Customer Owned</option>
              <option value="rental">Rental</option>
              <option value="loan">Loan</option>
              <option value="lease">Lease</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-500 font-medium mb-1">Customer</label>
            <select
              value={customerFilter}
              onChange={(e) => setCustomerFilter(e.target.value)}
              className="w-full rounded border border-gray-300 p-1.5 focus:border-yellow-600 focus:outline-none"
            >
              <option value="all">All Customers</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-gray-500 font-medium mb-1">Equipment Model</label>
            <select
              value={modelFilter}
              onChange={(e) => setModelFilter(e.target.value)}
              className="w-full rounded border border-gray-300 p-1.5 focus:border-yellow-600 focus:outline-none"
            >
              <option value="all">All Models</option>
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.model_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-4 pt-2 border-t border-gray-100">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={serviceDueOnly}
              onChange={(e) => setServiceDueOnly(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
            />
            <span className="flex items-center gap-1 text-amber-800">
              <Calendar className="h-3.5 w-3.5" /> Service Due / Overdue
            </span>
          </label>
          <div className="text-xs text-gray-400 ml-auto">
            Showing <strong className="text-gray-900">{machines.length}</strong> asset(s)
          </div>
        </div>
      </div>

      {/* Machine Table */}
      {isLoading ? (
        <div className="rounded-lg bg-white p-12 text-center text-gray-500 shadow-sm">Loading Machine Register...</div>
      ) : error ? (
        <div className="rounded-lg bg-red-50 p-6 text-center text-red-800 border border-red-200">
          Error loading machines: {(error as any)?.message}
        </div>
      ) : machines.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white p-16 text-center">
          <Wrench className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <h3 className="text-base font-bold text-gray-900">No equipment matches your filter criteria</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search query, status filters, or branch jurisdiction.
          </p>
          <button
            onClick={() => { setSelectedMachine(undefined); setIsCreateOpen(true); }}
            className="mt-4 rounded bg-yellow-600 px-4 py-2 text-sm font-semibold text-white hover:bg-yellow-700"
          >
            Create First Asset
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-4 py-3.5 text-left">Asset Number</th>
                <th className="px-4 py-3.5 text-left">Model / Name</th>
                <th className="px-4 py-3.5 text-left">Serial & QR</th>
                <th className="px-4 py-3.5 text-left">Status & Condition</th>
                <th className="px-4 py-3.5 text-left">Current Assignment</th>
                <th className="px-4 py-3.5 text-left">Next Service</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {machines.map((machine) => {
                const customer = customers.find((c) => c.id === machine.customer_id);
                const isOverdue =
                  machine.next_service_due_date &&
                  new Date(machine.next_service_due_date) <= new Date();

                return (
                  <tr key={machine.id} className="hover:bg-gray-50 transition">
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono font-bold text-gray-900">
                      <div className="flex items-center gap-2">
                        <span
                          onClick={() => router.push(`/machines/${machine.id}`)}
                          className="cursor-pointer text-yellow-700 hover:underline"
                        >
                          {machine.asset_number}
                        </span>
                      </div>
                      <div className="text-[10px] font-sans font-semibold text-gray-400 uppercase">
                        {machine.branch_id} • {machine.category}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-bold text-gray-900">{machine.name}</div>
                      <div className="text-xs text-gray-500">
                        {machine.model ? `${machine.model.manufacturer} - ${machine.model.model_name}` : 'Custom Asset'}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-gray-600">
                      <div>SN: <span className="font-medium text-gray-900">{machine.serial_number || '—'}</span></div>
                      <div>QR: <span className="font-medium text-gray-900">{machine.qr_code || '—'}</span></div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${getStatusBadge(
                          machine.status
                        )}`}
                      >
                        {machine.status.replace('_', ' ')}
                      </span>
                      <div className="mt-1 text-xs text-gray-500 capitalize font-medium">
                        Cond: {machine.condition} • {machine.ownership_type.replace('_', ' ')}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-xs">
                      {customer ? (
                        <div>
                          <div className="font-bold text-gray-900">{customer.name}</div>
                          <div className="text-gray-500">Site ID: {machine.site_id || 'Primary Site'}</div>
                        </div>
                      ) : (
                        <div className="text-gray-500">
                          <span className="font-semibold text-gray-700">Warehouse / Stock</span>
                          <div>Loc: {machine.warehouse_location_id || 'Main WH'}</div>
                        </div>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                      {machine.next_service_due_date ? (
                        <div
                          className={`flex items-center gap-1 font-semibold ${
                            isOverdue ? 'text-red-700 bg-red-50 p-1 rounded border border-red-200' : 'text-gray-700'
                          }`}
                        >
                          {isOverdue && <AlertTriangle className="h-3.5 w-3.5 text-red-600" />}
                          {new Date(machine.next_service_due_date).toLocaleDateString()}
                        </div>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                      {machine.meter_reading !== undefined && (
                        <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                          Meter: {machine.meter_reading.toLocaleString()}
                        </div>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => router.push(`/machines/${machine.id}`)}
                          className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                          title="View 360 Detail"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => { setSelectedMachine(machine); setIsEditOpen(true); }}
                          className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-yellow-600"
                          title="Edit Asset"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Register New Machine Asset">
        <MachineForm onSuccess={() => { setIsCreateOpen(false); refetch(); }} onCancel={() => setIsCreateOpen(false)} />
      </Modal>

      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Machine Asset Details">
        <MachineForm
          initialData={selectedMachine}
          onSuccess={() => { setIsEditOpen(false); refetch(); }}
          onCancel={() => setIsEditOpen(false)}
        />
      </Modal>

      <QrScannerModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
        onScanExactMatch={handleQrScanExactMatch}
      />
    </div>
  );
}
