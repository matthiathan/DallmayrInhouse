'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  useMachine,
  useMachineMovements,
  useMachineInspections,
  useMachineMutations,
} from '@/hooks/use-machines';
import {
  useCustomer,
  useCustomerSites,
  useCustomerContracts,
  useCustomerServiceJobs,
  useCustomerAttachments,
  useCustomerComments,
} from '@/hooks/use-customers';
import { Modal } from '@/components/ui/modal';
import { MachineForm } from '@/components/machines/machine-form';
import { MovementForm } from '@/components/machines/movement-form';
import { InspectionForm } from '@/components/machines/inspection-form';
import {
  Wrench,
  MapPin,
  Settings2,
  ArrowRightLeft,
  ClipboardCheck,
  FileText,
  Activity as ActivityIcon,
  Paperclip,
  MessageSquare,
  Edit2,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Building2,
  Truck,
  ShieldAlert,
  Camera,
  Plus,
} from 'lucide-react';

interface Machine360ViewProps {
  machineId: string;
}

export function Machine360View({ machineId }: Machine360ViewProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: machine, isLoading: isMachineLoading, error: machineError, refetch: refetchMachine } = useMachine(machineId);
  const { data: movements = [], isLoading: isMovementsLoading, refetch: refetchMovements } = useMachineMovements(machineId);
  const { data: inspections = [], isLoading: isInspectionsLoading, refetch: refetchInspections } = useMachineInspections(machineId);

  // If machine is assigned to a customer, fetch customer context
  const { data: customer } = useCustomer(machine?.customer_id || '');
  const { data: sites = [] } = useCustomerSites(machine?.customer_id || '');
  const { data: contracts = [] } = useCustomerContracts(machine?.customer_id || '');
  const { data: serviceJobs = [] } = useCustomerServiceJobs(machine?.customer_id || '');
  const { data: attachments = [] } = useCustomerAttachments(machine?.customer_id || '');
  const { data: comments = [] } = useCustomerComments(machine?.customer_id || '');

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isMovementOpen, setIsMovementOpen] = useState(false);
  const [isInspectionOpen, setIsInspectionOpen] = useState(false);

  if (isMachineLoading) {
    return <div className="p-12 text-center text-gray-500">Loading Machine 360 profile...</div>;
  }

  if (machineError || !machine) {
    return (
      <div className="rounded-lg bg-red-50 p-8 text-center text-red-800 border border-red-200">
        <h2 className="text-lg font-bold">Error Loading Machine Asset</h2>
        <p className="mt-1 text-sm">{machineError?.message || 'Asset not found in register.'}</p>
        <button
          onClick={() => router.push('/machines')}
          className="mt-4 rounded bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-800"
        >
          Back to Machine Register
        </button>
      </div>
    );
  }

  const assignedSite = sites.find((s) => s.id === machine.site_id);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in_stock':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'installed':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'reserved':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'in_transit':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'in_service':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30 font-bold';
      case 'under_repair':
        return 'bg-red-500/20 text-red-400 border-red-500/30 font-bold';
      case 'refurbishing':
        return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
      case 'decommissioned':
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
      case 'scrapped':
        return 'bg-gray-800 text-gray-400 border-gray-700';
      default:
        return 'bg-gray-500/20 text-gray-300';
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Wrench, count: null },
    { id: 'assignment', label: 'Current Assignment', icon: MapPin, count: null },
    { id: 'config', label: 'Configuration', icon: Settings2, count: null },
    { id: 'movements', label: 'Movements', icon: ArrowRightLeft, count: movements.length },
    { id: 'inspections', label: 'Inspections', icon: ClipboardCheck, count: inspections.length },
    { id: 'contracts', label: 'Contracts', icon: FileText, count: contracts.length },
    { id: 'service', label: 'Service History', icon: ActivityIcon, count: serviceJobs.length },
    { id: 'documents', label: 'Documents', icon: Paperclip, count: attachments.length },
    { id: 'activity', label: 'Activity', icon: MessageSquare, count: comments.length },
  ];

  const isOverdue =
    machine.next_service_due_date && new Date(machine.next_service_due_date) <= new Date();

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-lg bg-gray-900 p-6 text-white shadow">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <button
              onClick={() => router.push('/machines')}
              className="mt-1 rounded-full bg-gray-800 p-2 text-gray-300 hover:bg-gray-700 hover:text-white"
              title="Back to Machine Register"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-mono text-sm font-bold text-yellow-500">{machine.asset_number}</span>
                <span className="rounded bg-gray-800 px-2.5 py-0.5 text-xs font-semibold text-gray-300 uppercase">
                  Branch: {machine.branch_id}
                </span>
                <span
                  className={`rounded-full border px-3 py-0.5 text-xs font-bold capitalize ${getStatusBadge(
                    machine.status
                  )}`}
                >
                  {machine.status.replace('_', ' ')}
                </span>
                <span className="rounded bg-gray-800/80 px-2.5 py-0.5 text-xs font-medium text-gray-300 capitalize">
                  Cond: {machine.condition}
                </span>
              </div>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white">{machine.name}</h1>
              {machine.model && (
                <p className="text-sm text-gray-400">
                  Model: <span className="text-gray-200 font-semibold">{machine.model.manufacturer} - {machine.model.model_name}</span>
                  {machine.model.variant && <span className="text-gray-400"> ({machine.model.variant})</span>}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsMovementOpen(true)}
              className="flex items-center gap-1.5 rounded bg-yellow-600 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-yellow-700"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              Record Movement
            </button>
            <button
              onClick={() => setIsInspectionOpen(true)}
              className="flex items-center gap-1.5 rounded bg-gray-800 border border-gray-700 px-3.5 py-2 text-xs font-bold text-yellow-400 hover:bg-gray-700"
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              QA Inspection
            </button>
            <button
              onClick={() => setIsEditOpen(true)}
              className="flex items-center gap-1.5 rounded border border-gray-700 bg-gray-800 px-3.5 py-2 text-xs font-medium text-white hover:bg-gray-700"
            >
              <Edit2 className="h-3.5 w-3.5 text-yellow-500" />
              Edit Asset
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-gray-200 bg-white shadow-sm rounded-t-lg">
        <nav className="flex overflow-x-auto p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'border-yellow-600 text-yellow-700 bg-yellow-50/50 font-semibold'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-yellow-600' : 'text-gray-400'}`} />
                {tab.label}
                {tab.count !== null && (
                  <span
                    className={`ml-1 rounded-full px-2 py-0.5 text-xs ${
                      isActive ? 'bg-yellow-600 text-white font-bold' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Contents */}
      <div className="rounded-b-lg bg-white p-6 shadow">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-5">
              <h3 className="border-b pb-2 text-base font-bold text-gray-900 flex items-center gap-2">
                <Wrench className="h-4 w-4 text-yellow-600" />
                Asset Identification & Status
              </h3>
              <dl className="grid grid-cols-1 gap-y-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Asset Number</dt>
                  <dd className="mt-0.5 font-mono font-bold text-yellow-700">{machine.asset_number}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Serial Number</dt>
                  <dd className="mt-0.5 font-mono font-medium text-gray-900">{machine.serial_number || 'Not Recorded'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">QR / Barcode Tag</dt>
                  <dd className="mt-0.5 font-mono font-medium text-gray-900">{machine.qr_code || 'Not Tagged'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Equipment Category</dt>
                  <dd className="mt-0.5 font-medium uppercase text-gray-900">{machine.category}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Current Status</dt>
                  <dd className="mt-0.5 font-bold capitalize text-gray-900">{machine.status.replace('_', ' ')}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Ownership Type</dt>
                  <dd className="mt-0.5 font-medium capitalize text-gray-900">{machine.ownership_type.replace('_', ' ')}</dd>
                </div>
              </dl>
            </div>

            <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-5">
              <h3 className="border-b pb-2 text-base font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-yellow-600" />
                Maintenance & Warranty Schedule
              </h3>
              <dl className="grid grid-cols-1 gap-y-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Last Service Date</dt>
                  <dd className="mt-0.5 font-medium text-gray-900">
                    {machine.last_service_date ? new Date(machine.last_service_date).toLocaleDateString() : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Next Service Due</dt>
                  <dd className="mt-0.5 font-bold">
                    {machine.next_service_due_date ? (
                      <span className={isOverdue ? 'text-red-600 flex items-center gap-1' : 'text-gray-900'}>
                        {isOverdue && <AlertTriangle className="h-4 w-4" />}
                        {new Date(machine.next_service_due_date).toLocaleDateString()}
                      </span>
                    ) : (
                      '—'
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Warranty Expiration</dt>
                  <dd className="mt-0.5 font-medium text-gray-900">
                    {machine.warranty_end_date ? new Date(machine.warranty_end_date).toLocaleDateString() : 'Standard Warranty'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Current Meter Reading</dt>
                  <dd className="mt-0.5 font-mono font-bold text-gray-900">
                    {machine.meter_reading !== undefined ? `${machine.meter_reading.toLocaleString()} Cups/Cycles` : '0'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {/* CURRENT ASSIGNMENT TAB */}
        {activeTab === 'assignment' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Current Location & Customer Assignment</h3>
                <p className="text-xs text-gray-500">Track where this asset is currently installed or stored in the warehouse.</p>
              </div>
              <button
                onClick={() => setIsMovementOpen(true)}
                className="flex items-center gap-2 rounded bg-yellow-600 px-4 py-2 text-sm font-semibold text-white hover:bg-yellow-700"
              >
                <ArrowRightLeft className="h-4 w-4" />
                Transfer / Move Asset
              </button>
            </div>

            {customer ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-lg border border-yellow-300 bg-yellow-50/40 p-5">
                  <div className="flex items-center gap-2 text-yellow-800 font-bold mb-3 border-b border-yellow-200 pb-2">
                    <Building2 className="h-5 w-5 text-yellow-600" />
                    Assigned Customer Account
                  </div>
                  <div className="space-y-2 text-sm">
                    <p><strong className="text-gray-700">Customer Number:</strong> <span className="font-mono font-semibold">{customer.customer_number}</span></p>
                    <p><strong className="text-gray-700">Legal Name:</strong> <span className="font-bold text-gray-900">{customer.name}</span></p>
                    {customer.trading_name && <p><strong className="text-gray-700">Trading As:</strong> {customer.trading_name}</p>}
                    <p><strong className="text-gray-700">Account Status:</strong> <span className="capitalize font-semibold text-green-700">{customer.account_status}</span></p>
                    <div className="pt-2">
                      <button
                        onClick={() => router.push(`/customers/${customer.id}`)}
                        className="text-xs font-bold text-yellow-700 hover:underline flex items-center gap-1"
                      >
                        View Full Customer 360 Profile →
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 bg-gray-50 p-5">
                  <div className="flex items-center gap-2 text-gray-900 font-bold mb-3 border-b pb-2">
                    <MapPin className="h-5 w-5 text-yellow-600" />
                    Installed Site Address
                  </div>
                  {assignedSite ? (
                    <div className="space-y-2 text-sm text-gray-700">
                      <p className="font-bold text-gray-900">{assignedSite.name}</p>
                      <p>{assignedSite.address_line_1}, {assignedSite.city} ({assignedSite.postal_code})</p>
                      <p><strong className="text-gray-600">Operating Hours:</strong> {assignedSite.operating_hours || 'Standard 08:00 - 17:00'}</p>
                      {assignedSite.service_instructions && (
                        <div className="mt-2 bg-white p-2 rounded border text-xs">
                          <strong className="text-gray-800">Tech Access Notes:</strong> {assignedSite.service_instructions}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">No specific site assigned (Customer-wide deployment).</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-12 text-center">
                <Truck className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                <h4 className="text-base font-bold text-gray-900">Unassigned Asset — In Warehouse Stock</h4>
                <p className="mt-1 text-sm text-gray-500">
                  Current Warehouse Location: <span className="font-mono font-bold text-gray-900">{machine.warehouse_location_id || 'Main Warehouse'}</span>
                </p>
                <p className="text-xs text-gray-400 mt-0.5">Branch Jurisdiction: {machine.branch_id}</p>
                <button
                  onClick={() => setIsMovementOpen(true)}
                  className="mt-4 rounded bg-yellow-600 px-4 py-2 text-sm font-semibold text-white hover:bg-yellow-700"
                >
                  Allocate & Install at Customer Site
                </button>
              </div>
            )}
          </div>
        )}

        {/* CONFIGURATION TAB */}
        {activeTab === 'config' && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-gray-900">Engineering Specifications & Default Configuration</h3>
            {machine.model ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-4 rounded-lg border border-gray-200 p-5 bg-gray-50">
                  <h4 className="font-bold text-gray-900 border-b pb-2">Manufacturer Requirements</h4>
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-xs font-semibold text-gray-500 uppercase block">Water Supply Requirements</span>
                      <span className="text-gray-800">{machine.model.water_requirements || 'Standard mains connection'}</span>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-gray-500 uppercase block">Electrical Power Supply</span>
                      <span className="text-gray-800">{machine.model.electrical_requirements || '230V Single Phase 16A'}</span>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-gray-500 uppercase block">Cleaning & Hygiene Protocol</span>
                      <span className="text-gray-800">{machine.model.cleaning_requirements || 'Daily chemical tablet wash'}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 rounded-lg border border-gray-200 p-5 bg-gray-50">
                  <h4 className="font-bold text-gray-900 border-b pb-2">Default Equipment Template</h4>
                  <p className="text-sm italic text-gray-700 bg-white p-3 rounded border border-gray-200">
                    &quot;{machine.model.default_configuration || 'Standard factory configuration'}&quot;
                  </p>
                  <div className="pt-2 text-xs text-gray-500">
                    Expected Lifespan: <strong className="text-gray-800">{machine.model.expected_life_years || 5} Years</strong> • Maintenance Cycle: <strong className="text-gray-800">{machine.model.maintenance_interval_days || 180} Days</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500 border rounded-lg">No equipment model linked to this asset.</div>
            )}
          </div>
        )}

        {/* MOVEMENTS TAB */}
        {activeTab === 'movements' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Historical Movement Workflow & Transfer Log</h3>
                <p className="text-xs text-gray-500">All warehouse transfers, site installations, removals, and refurbishments.</p>
              </div>
              <button
                onClick={() => setIsMovementOpen(true)}
                className="flex items-center gap-1.5 rounded bg-yellow-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-yellow-700"
              >
                <Plus className="h-4 w-4" />
                Record New Movement
              </button>
            </div>

            {isMovementsLoading ? (
              <div className="p-8 text-center text-gray-500">Loading movement history...</div>
            ) : movements.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
                <ArrowRightLeft className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="font-medium">No movement history recorded yet for this asset</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Date & Time</th>
                      <th className="px-4 py-3 text-left font-medium">Movement Type</th>
                      <th className="px-4 py-3 text-left font-medium">Status Transition</th>
                      <th className="px-4 py-3 text-left font-medium">Target Assignment</th>
                      <th className="px-4 py-3 text-left font-medium">Meter Reading</th>
                      <th className="px-4 py-3 text-left font-medium">Notes / Authorization</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {movements.map((move) => (
                      <tr key={move.id} className="hover:bg-gray-50">
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-600">
                          {new Date(move.created_at).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 font-bold text-gray-900 capitalize">
                          {move.movement_type.replace('_', ' ')}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <span className="text-gray-400">{move.from_status || '—'}</span>{' '}
                          <span className="font-bold text-gray-800">→ {move.to_status}</span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-700">
                          {move.to_customer_id ? `Customer ID: ${move.to_customer_id}` : `Loc: ${move.to_location_id || 'Warehouse'}`}
                        </td>
                        <td className="px-4 py-3 font-mono font-medium text-gray-900">
                          {move.meter_reading !== undefined && move.meter_reading !== null ? move.meter_reading.toLocaleString() : '—'}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-600 max-w-xs truncate">{move.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* INSPECTIONS TAB */}
        {activeTab === 'inspections' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">QA Engineering & Safety Inspections</h3>
                <p className="text-xs text-gray-500">Pre-installation checks, routine maintenance QA, and refurbishment audits.</p>
              </div>
              <button
                onClick={() => setIsInspectionOpen(true)}
                className="flex items-center gap-1.5 rounded bg-yellow-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-yellow-700"
              >
                <Plus className="h-4 w-4" />
                Record QA Inspection
              </button>
            </div>

            {isInspectionsLoading ? (
              <div className="p-8 text-center text-gray-500">Loading inspection reports...</div>
            ) : inspections.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
                <ClipboardCheck className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="font-medium">No QA inspections recorded yet for this asset</p>
              </div>
            ) : (
              <div className="space-y-4">
                {inspections.map((ins) => (
                  <div key={ins.id} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition hover:border-yellow-500">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b pb-3">
                      <div className="flex items-center gap-2">
                        <ClipboardCheck className="h-5 w-5 text-yellow-600" />
                        <h4 className="font-bold text-gray-900 capitalize">{ins.inspection_type.replace('_', ' ')} Inspection</h4>
                        <span className="text-xs text-gray-500">• {new Date(ins.created_at).toLocaleString()}</span>
                      </div>
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-extrabold uppercase ${
                          ins.result === 'pass'
                            ? 'bg-green-100 text-green-800 border border-green-300'
                            : ins.result === 'conditional'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-red-100 text-red-800 border border-red-300'
                        }`}
                      >
                        Result: {ins.result}
                      </span>
                    </div>

                    {ins.checklist_data && (
                      <div className="mt-3 rounded bg-gray-50 p-3 text-xs text-gray-700 font-mono border border-gray-200">
                        <span className="font-semibold text-gray-800 block mb-1">Checklist Verification Data:</span>
                        {ins.checklist_data}
                      </div>
                    )}

                    {ins.notes && (
                      <p className="mt-3 text-sm text-gray-800 bg-yellow-50/30 p-2.5 rounded border border-yellow-100">
                        <strong className="text-gray-900">Inspector Findings:</strong> {ins.notes}
                      </p>
                    )}

                    {(ins.photo_url_1 || ins.photo_url_2) && (
                      <div className="mt-3 flex items-center gap-4 border-t pt-2 text-xs text-yellow-700">
                        {ins.photo_url_1 && (
                          <a href={ins.photo_url_1} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:underline">
                            <Camera className="h-4 w-4" /> View Evidence Photo 1
                          </a>
                        )}
                        {ins.photo_url_2 && (
                          <a href={ins.photo_url_2} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:underline">
                            <Camera className="h-4 w-4" /> View Evidence Photo 2
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CONTRACTS TAB */}
        {activeTab === 'contracts' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-900">Linked Service & Maintenance SLAs</h3>
            {contracts.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
                <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="font-medium">No service contracts currently linked to this customer/asset</p>
              </div>
            ) : (
              <div className="space-y-3">
                {contracts.map((c) => (
                  <div key={c.id} className="rounded border p-4 bg-white shadow-sm flex justify-between items-center">
                    <div>
                      <span className="font-mono font-bold text-gray-900">{c.contract_number}</span> — <span className="font-semibold text-gray-800">{c.contract_type}</span>
                      <div className="text-xs text-gray-500">Status: <span className="capitalize font-medium">{c.status}</span> • SLA: {c.sla_response_hours} Hours</div>
                    </div>
                    <button onClick={() => router.push(`/customers/${c.customer_id}`)} className="text-xs font-bold text-yellow-700 hover:underline">
                      View SLA →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SERVICE HISTORY TAB */}
        {activeTab === 'service' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-900">Asset Service & Maintenance History</h3>
            {serviceJobs.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
                <ActivityIcon className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="font-medium">No service callouts logged for this asset</p>
              </div>
            ) : (
              <div className="space-y-3">
                {serviceJobs.map((j) => (
                  <div key={j.id} className="rounded border p-3 bg-white text-sm flex justify-between items-center">
                    <div>
                      <span className="font-mono font-bold text-gray-900">{j.job_number}</span> • <span className="font-medium text-gray-800">{j.service_type}</span>
                      <div className="text-xs text-gray-500">Priority: {j.priority} • Status: {j.status}</div>
                    </div>
                    <span className="text-xs text-gray-400">{new Date(j.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* DOCUMENTS TAB */}
        {activeTab === 'documents' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-900">Asset Manuals, Diagrams & Certificates</h3>
            <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center text-gray-500">
              <Paperclip className="mx-auto h-8 w-8 text-yellow-600 mb-2" />
              <p className="font-semibold text-gray-700">Upload Electrical Diagrams, Calibration Certificates, or Manuals</p>
              <p className="text-xs text-gray-400 mt-1">Stored securely in supabase erp-files bucket.</p>
            </div>
          </div>
        )}

        {/* ACTIVITY TAB */}
        {activeTab === 'activity' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-900">Asset Activity & Technician Discussion</h3>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <textarea
                rows={3}
                placeholder="Add an internal engineering note or observation for this machine..."
                className="w-full rounded border border-gray-300 p-2.5 text-sm focus:border-yellow-600 focus:outline-none bg-white"
              />
              <div className="mt-2 flex justify-end">
                <button className="rounded bg-gray-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-gray-800">
                  Post Note
                </button>
              </div>
            </div>

            {comments.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400">No engineering notes recorded yet.</div>
            ) : (
              <div className="space-y-3">
                {comments.map((c) => (
                  <div key={c.id} className="rounded border p-3 bg-white text-sm">
                    <div className="text-xs text-gray-500 mb-1 flex justify-between">
                      <span className="font-semibold text-gray-700">User ID: {c.author_id}</span>
                      <span>{new Date(c.created_at).toLocaleString()}</span>
                    </div>
                    <p className="text-gray-800">{c.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Machine Asset Details">
        <MachineForm
          initialData={machine}
          onSuccess={() => { setIsEditOpen(false); refetchMachine(); }}
          onCancel={() => setIsEditOpen(false)}
        />
      </Modal>

      <Modal isOpen={isMovementOpen} onClose={() => setIsMovementOpen(false)} title="Record Machine Movement & Allocation">
        <MovementForm
          machine={machine}
          onSuccess={() => { setIsMovementOpen(false); refetchMachine(); refetchMovements(); }}
          onCancel={() => setIsMovementOpen(false)}
        />
      </Modal>

      <Modal isOpen={isInspectionOpen} onClose={() => setIsInspectionOpen(false)} title="Record Engineering QA Inspection">
        <InspectionForm
          machine={machine}
          onSuccess={() => { setIsInspectionOpen(false); refetchInspections(); }}
          onCancel={() => setIsInspectionOpen(false)}
        />
      </Modal>
    </div>
  );
}
