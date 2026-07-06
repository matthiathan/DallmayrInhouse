'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  useCustomer,
  useCustomerSites,
  useCustomerContacts,
  useCustomerContracts,
  useCustomerMachines,
  useCustomerOrders,
  useCustomerDeliveries,
  useCustomerServiceJobs,
  useCustomerAttachments,
  useCustomerComments,
  useCustomerMutations,
} from '@/hooks/use-customers';
import { Modal } from '@/components/ui/modal';
import { CustomerForm } from '@/components/customers/customer-form';
import { SiteForm } from '@/components/customers/site-form';
import { ContactForm } from '@/components/customers/contact-form';
import { ContractForm } from '@/components/customers/contract-form';
import { Site, Contact, Contract } from '@/types/customer';
import {
  Building2,
  MapPin,
  Users,
  FileText,
  Wrench,
  ShoppingCart,
  Truck,
  Activity as ActivityIcon,
  Paperclip,
  MessageSquare,
  Plus,
  Edit2,
  Archive,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldAlert,
} from 'lucide-react';

interface Customer360ViewProps {
  customerId: string;
}

export function Customer360View({ customerId }: Customer360ViewProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: customer, isLoading: isCustomerLoading, error: customerError, refetch: refetchCustomer } = useCustomer(customerId);
  const { data: sites = [], isLoading: isSitesLoading, refetch: refetchSites } = useCustomerSites(customerId);
  const { data: contacts = [], isLoading: isContactsLoading, refetch: refetchContacts } = useCustomerContacts(customerId);
  const { data: contracts = [], isLoading: isContractsLoading, refetch: refetchContracts } = useCustomerContracts(customerId);
  const { data: machines = [], isLoading: isMachinesLoading } = useCustomerMachines(customerId);
  const { data: orders = [], isLoading: isOrdersLoading } = useCustomerOrders(customerId);
  const { data: deliveries = [], isLoading: isDeliveriesLoading } = useCustomerDeliveries(customerId);
  const { data: serviceJobs = [], isLoading: isServiceLoading } = useCustomerServiceJobs(customerId);
  const { data: attachments = [], isLoading: isAttachmentsLoading } = useCustomerAttachments(customerId);
  const { data: comments = [], isLoading: isCommentsLoading } = useCustomerComments(customerId);

  const { archiveCustomer } = useCustomerMutations();

  // Modals state
  const [isEditCustomerOpen, setIsEditCustomerOpen] = useState(false);
  const [isSiteModalOpen, setIsSiteModalOpen] = useState(false);
  const [selectedSite, setSelectedSite] = useState<Site | undefined>(undefined);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | undefined>(undefined);
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<Contract | undefined>(undefined);
  const [archiveConfirm, setArchiveConfirm] = useState(false);

  if (isCustomerLoading) {
    return <div className="p-12 text-center text-gray-500">Loading Customer 360 profile...</div>;
  }

  if (customerError || !customer) {
    return (
      <div className="rounded-lg bg-red-50 p-8 text-center text-red-800 border border-red-200">
        <h2 className="text-lg font-bold">Error Loading Customer</h2>
        <p className="mt-1 text-sm">{customerError?.message || 'Customer account not found.'}</p>
        <button
          onClick={() => router.push('/customers')}
          className="mt-4 rounded bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-800"
        >
          Back to Customers
        </button>
      </div>
    );
  }

  const handleArchive = async () => {
    try {
      await archiveCustomer.mutateAsync(customerId);
      setArchiveConfirm(false);
      refetchCustomer();
    } catch (err: any) {
      alert(err.message || 'Failed to archive customer');
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Building2, count: null },
    { id: 'sites', label: 'Sites', icon: MapPin, count: sites.length },
    { id: 'contacts', label: 'Contacts', icon: Users, count: contacts.length },
    { id: 'contracts', label: 'Contracts', icon: FileText, count: contracts.length },
    { id: 'machines', label: 'Machines', icon: Wrench, count: machines.length },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, count: orders.length },
    { id: 'deliveries', label: 'Deliveries', icon: Truck, count: deliveries.length },
    { id: 'service', label: 'Service History', icon: ActivityIcon, count: serviceJobs.length },
    { id: 'documents', label: 'Documents', icon: Paperclip, count: attachments.length },
    { id: 'activity', label: 'Activity', icon: MessageSquare, count: comments.length },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-lg bg-gray-900 p-6 text-white shadow">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <button
              onClick={() => router.push('/customers')}
              className="mt-1 rounded-full bg-gray-800 p-2 text-gray-300 hover:bg-gray-700 hover:text-white"
              title="Back to Customers"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold text-yellow-500">{customer.customer_number}</span>
                <span className="rounded bg-gray-800 px-2.5 py-0.5 text-xs font-semibold text-gray-300 uppercase">
                  Branch: {customer.branch_id}
                </span>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-bold capitalize ${
                    customer.account_status === 'active'
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : customer.account_status === 'prospect'
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      : customer.account_status === 'suspended'
                      ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                      : 'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}
                >
                  {customer.account_status}
                </span>
                {!customer.is_active && (
                  <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">INACTIVE</span>
                )}
              </div>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white">{customer.name}</h1>
              {customer.trading_name && (
                <p className="text-sm text-gray-400">Trading As: <span className="text-gray-200">{customer.trading_name}</span></p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsEditCustomerOpen(true)}
              className="flex items-center gap-2 rounded border border-gray-700 bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
            >
              <Edit2 className="h-4 w-4 text-yellow-500" />
              Edit Account
            </button>
            {customer.account_status !== 'archived' && (
              <button
                onClick={() => setArchiveConfirm(true)}
                className="flex items-center gap-2 rounded bg-red-900/40 border border-red-700/60 px-4 py-2 text-sm font-medium text-red-300 hover:bg-red-900/70"
              >
                <Archive className="h-4 w-4" />
                Archive
              </button>
            )}
          </div>
        </div>

        {archiveConfirm && (
          <div className="mt-4 rounded border border-red-600/50 bg-red-950/60 p-4 text-red-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-400" />
                <span className="text-sm font-medium">Are you sure you want to archive this customer account? Historical records will be preserved.</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setArchiveConfirm(false)}
                  className="rounded bg-gray-800 px-3 py-1 text-xs font-medium text-gray-300 hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleArchive}
                  className="rounded bg-red-600 px-3 py-1 text-xs font-bold text-white hover:bg-red-700"
                >
                  Confirm Archive
                </button>
              </div>
            </div>
          </div>
        )}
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
                <Building2 className="h-4 w-4 text-yellow-600" />
                Account Profile & Financials
              </h3>
              <dl className="grid grid-cols-1 gap-y-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Customer Number</dt>
                  <dd className="mt-0.5 font-mono font-medium text-gray-900">{customer.customer_number}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Branch Jurisdiction</dt>
                  <dd className="mt-0.5 font-medium text-gray-900 uppercase">{customer.branch_id}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Legal Entity Name</dt>
                  <dd className="mt-0.5 font-medium text-gray-900">{customer.name}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Trading Name (T/A)</dt>
                  <dd className="mt-0.5 font-medium text-gray-900">{customer.trading_name || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">VAT Registration No</dt>
                  <dd className="mt-0.5 font-mono font-medium text-gray-900">{customer.vat_number || 'Not provided'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Account Status</dt>
                  <dd className="mt-0.5 font-semibold capitalize text-gray-900">{customer.account_status}</dd>
                </div>
              </dl>
            </div>

            <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-5">
              <h3 className="border-b pb-2 text-base font-bold text-gray-900 flex items-center gap-2">
                <Users className="h-4 w-4 text-yellow-600" />
                Primary Contact Details
              </h3>
              <dl className="grid grid-cols-1 gap-y-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Primary Email Address</dt>
                  <dd className="mt-0.5 font-medium text-gray-900">{customer.email || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Landline / Phone</dt>
                  <dd className="mt-0.5 font-medium text-gray-900">{customer.phone || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Total Sites Logged</dt>
                  <dd className="mt-0.5 font-bold text-gray-900">{sites.length} operating site(s)</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-gray-500 uppercase">Active Contracts</dt>
                  <dd className="mt-0.5 font-bold text-gray-900">{contracts.filter(c => c.status === 'active').length} active SLA(s)</dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {/* SITES TAB */}
        {activeTab === 'sites' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Customer Sites & Delivery Addresses</h3>
                <p className="text-xs text-gray-500">Manage GPS coordinates, delivery instructions, and operating schedules.</p>
              </div>
              <button
                onClick={() => { setSelectedSite(undefined); setIsSiteModalOpen(true); }}
                className="flex items-center gap-2 rounded bg-yellow-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-yellow-700"
              >
                <Plus className="h-4 w-4" />
                Add New Site
              </button>
            </div>

            {isSitesLoading ? (
              <div className="p-8 text-center text-gray-500">Loading sites...</div>
            ) : sites.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
                <MapPin className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="font-medium">No sites registered for this customer yet</p>
                <p className="text-xs text-gray-400 mt-1">At least one site is required for machine installations and sales orders.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {sites.map((site) => (
                  <div key={site.id} className="relative rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition hover:border-yellow-500">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-yellow-600" />
                        <h4 className="font-bold text-gray-900">{site.name}</h4>
                        {site.is_primary && (
                          <span className="rounded bg-yellow-100 px-2 py-0.5 text-xs font-bold text-yellow-800">Primary</span>
                        )}
                        {!site.is_active && (
                          <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">Inactive</span>
                        )}
                      </div>
                      <button
                        onClick={() => { setSelectedSite(site); setIsSiteModalOpen(true); }}
                        className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                        title="Edit Site"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 space-y-1 text-sm text-gray-600">
                      <p className="font-medium text-gray-800">{site.address_line_1}</p>
                      {site.address_line_2 && <p>{site.address_line_2}</p>}
                      <p>{site.city}, <span className="font-mono text-xs">{site.postal_code}</span></p>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 border-t pt-3 text-xs text-gray-500">
                      <div>
                        <span className="font-semibold text-gray-700">Operating Hours: </span>
                        {site.operating_hours || 'Standard 08:00 - 17:00'}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-700">Delivery Hours: </span>
                        {site.delivery_hours || 'Standard 08:30 - 16:30'}
                      </div>
                      {site.gps_lat !== undefined && site.gps_long !== undefined && (
                        <div className="col-span-2 font-mono text-yellow-700 font-medium">
                          GPS: {site.gps_lat}, {site.gps_long}
                        </div>
                      )}
                      {site.route_area && (
                        <div className="col-span-2">
                          <span className="font-semibold text-gray-700">Route Area: </span>
                          <span className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-800">{site.route_area}</span>
                        </div>
                      )}
                    </div>

                    {(site.access_instructions || site.security_instructions || site.service_instructions || site.delivery_instructions) && (
                      <div className="mt-3 rounded bg-gray-50 p-2.5 text-xs text-gray-600 border border-gray-100 space-y-1">
                        {site.access_instructions && <p><strong className="text-gray-800">Access:</strong> {site.access_instructions}</p>}
                        {site.security_instructions && <p><strong className="text-gray-800">Security/Parking:</strong> {site.security_instructions}</p>}
                        {site.service_instructions && <p><strong className="text-gray-800">Service Tech:</strong> {site.service_instructions}</p>}
                        {site.delivery_instructions && <p><strong className="text-gray-800">Delivery Driver:</strong> {site.delivery_instructions}</p>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CONTACTS TAB */}
        {activeTab === 'contacts' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Customer Contacts & Roles</h3>
                <p className="text-xs text-gray-500">Manage billing, technical, facilities, and site-specific contacts.</p>
              </div>
              <button
                onClick={() => { setSelectedContact(undefined); setIsContactModalOpen(true); }}
                className="flex items-center gap-2 rounded bg-yellow-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-yellow-700"
              >
                <Plus className="h-4 w-4" />
                Add New Contact
              </button>
            </div>

            {isContactsLoading ? (
              <div className="p-8 text-center text-gray-500">Loading contacts...</div>
            ) : contacts.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
                <Users className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="font-medium">No contacts registered for this customer yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Name & Job Title</th>
                      <th className="px-4 py-3 text-left font-medium">Role & Site</th>
                      <th className="px-4 py-3 text-left font-medium">Contact Details</th>
                      <th className="px-4 py-3 text-left font-medium">Pref. Method</th>
                      <th className="px-4 py-3 text-left font-medium">Status</th>
                      <th className="px-4 py-3 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {contacts.map((contact) => {
                      const linkedSite = sites.find((s) => s.id === contact.site_id);
                      return (
                        <tr key={contact.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="font-bold text-gray-900 flex items-center gap-1.5">
                              {contact.full_name}
                              {contact.is_primary && (
                                <span className="rounded bg-yellow-100 px-1.5 py-0.5 text-[10px] font-bold text-yellow-800">Primary</span>
                              )}
                            </div>
                            {contact.job_title && <div className="text-xs text-gray-500">{contact.job_title}</div>}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-gray-800">{contact.contact_role || 'General'}</div>
                            <div className="text-xs text-gray-500">
                              {linkedSite ? `Site: ${linkedSite.name}` : 'All Sites (Customer-wide)'}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {contact.email && <div className="text-gray-900">{contact.email}</div>}
                            {contact.mobile && <div className="text-gray-600">Mob: {contact.mobile}</div>}
                            {contact.phone && <div className="text-gray-500">Tel: {contact.phone}</div>}
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex rounded bg-gray-100 px-2 py-0.5 text-xs font-medium uppercase text-gray-700">
                              {contact.preferred_communication_method || 'email'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                                contact.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {contact.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => { setSelectedContact(contact); setIsContactModalOpen(true); }}
                              className="text-gray-500 hover:text-yellow-600"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* CONTRACTS TAB */}
        {activeTab === 'contracts' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Service & Rental Contracts (SLA)</h3>
                <p className="text-xs text-gray-500">SLA response times, labour, travel, and maintenance entitlements.</p>
              </div>
              <button
                onClick={() => { setSelectedContract(undefined); setIsContractModalOpen(true); }}
                className="flex items-center gap-2 rounded bg-yellow-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-yellow-700"
              >
                <Plus className="h-4 w-4" />
                Add New Contract
              </button>
            </div>

            {isContractsLoading ? (
              <div className="p-8 text-center text-gray-500">Loading contracts...</div>
            ) : contracts.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
                <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="font-medium">No service contracts registered for this customer</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {contracts.map((contract) => {
                  const linkedSite = sites.find((s) => s.id === contract.site_id);
                  return (
                    <div key={contract.id} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition hover:border-yellow-500">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b pb-3">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-yellow-600" />
                          <div>
                            <span className="font-mono text-base font-bold text-gray-900">{contract.contract_number}</span>
                            <span className="ml-3 text-sm font-semibold text-gray-700">{contract.contract_type}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`rounded-full px-3 py-0.5 text-xs font-bold uppercase ${
                              contract.status === 'active'
                                ? 'bg-green-100 text-green-800 border border-green-300'
                                : contract.status === 'draft'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {contract.status}
                          </span>
                          <button
                            onClick={() => { setSelectedContract(contract); setIsContractModalOpen(true); }}
                            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
                        <div>
                          <span className="text-xs font-semibold text-gray-500 uppercase block">Duration</span>
                          <span className="font-medium text-gray-900">{new Date(contract.start_date).toLocaleDateString()} — {new Date(contract.end_date).toLocaleDateString()}</span>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-gray-500 uppercase block">Agreement Type / SLA</span>
                          <span className="font-medium text-gray-900">{contract.agreement_type || 'Standard Agreement'}</span>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-gray-500 uppercase block">Target SLA Response</span>
                          <span className="font-bold text-yellow-700">{contract.sla_response_hours ? `${contract.sla_response_hours} Hours` : 'Standard Workday'}</span>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3">
                        <span className="text-xs font-semibold text-gray-500 uppercase mr-1">Entitlements:</span>
                        {contract.labour_entitlement ? (
                          <span className="inline-flex items-center gap-1 rounded bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 border border-green-200">
                            <CheckCircle2 className="h-3 w-3" /> Labour Covered
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">No Labour</span>
                        )}

                        {contract.travel_entitlement ? (
                          <span className="inline-flex items-center gap-1 rounded bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 border border-green-200">
                            <CheckCircle2 className="h-3 w-3" /> Travel Covered
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">No Travel</span>
                        )}

                        {contract.parts_entitlement ? (
                          <span className="inline-flex items-center gap-1 rounded bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 border border-green-200">
                            <CheckCircle2 className="h-3 w-3" /> Parts Included
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">Parts Billable</span>
                        )}

                        {contract.maintenance_entitlement ? (
                          <span className="inline-flex items-center gap-1 rounded bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 border border-green-200">
                            <CheckCircle2 className="h-3 w-3" /> Preventive Maint.
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">No PM</span>
                        )}

                        {contract.warranty_override && (
                          <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 border border-amber-300">
                            <ShieldAlert className="h-3 w-3" /> Warranty Override Active
                          </span>
                        )}

                        {linkedSite && (
                          <span className="ml-auto text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded">
                            Linked Site: <strong>{linkedSite.name}</strong>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* MACHINES TAB */}
        {activeTab === 'machines' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Linked Machines & Asset Register</h3>
                <p className="text-xs text-gray-500">Coffee machines, vending equipment, and assets assigned to this customer.</p>
              </div>
            </div>

            {machines.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
                <Wrench className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="font-medium">No machines assigned to this customer yet</p>
                <p className="text-xs text-gray-400 mt-1">Assign machines via the Machine & Asset Register module.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Asset Number</th>
                      <th className="px-4 py-3 text-left font-medium">Serial Number</th>
                      <th className="px-4 py-3 text-left font-medium">Machine Model / Name</th>
                      <th className="px-4 py-3 text-left font-medium">Status</th>
                      <th className="px-4 py-3 text-left font-medium">Site ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {machines.map((m) => (
                      <tr key={m.id} className="hover:bg-gray-50 font-mono text-xs">
                        <td className="px-4 py-3 font-bold text-gray-900">{m.asset_number}</td>
                        <td className="px-4 py-3 text-gray-600">{m.serial_number || '—'}</td>
                        <td className="px-4 py-3 font-sans text-sm font-medium text-gray-900">{m.name}</td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-blue-100 px-2 py-0.5 font-sans font-semibold text-blue-800 capitalize">{m.status}</span>
                        </td>
                        <td className="px-4 py-3 text-gray-500">{m.site_id || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-900">Customer Sales Orders</h3>
            {orders.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
                <ShoppingCart className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="font-medium">No sales orders found for this customer</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Order Number</th>
                      <th className="px-4 py-3 text-left font-medium">Type & Priority</th>
                      <th className="px-4 py-3 text-left font-medium">Status</th>
                      <th className="px-4 py-3 text-left font-medium">Requested Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {orders.map((o) => (
                      <tr key={o.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono font-bold text-gray-900">{o.order_number}</td>
                        <td className="px-4 py-3">
                          <span className="font-medium text-gray-800">{o.order_type}</span>{' '}
                          <span className="text-xs text-gray-500">({o.priority})</span>
                        </td>
                        <td className="px-4 py-3 capitalize"><span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-semibold">{o.status}</span></td>
                        <td className="px-4 py-3 text-gray-600">{new Date(o.requested_date).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* DELIVERIES TAB */}
        {activeTab === 'deliveries' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-900">Delivery Log & Proof of Delivery</h3>
            {deliveries.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
                <Truck className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="font-medium">No deliveries recorded for this customer yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Delivery Number</th>
                      <th className="px-4 py-3 text-left font-medium">Status</th>
                      <th className="px-4 py-3 text-left font-medium">Delivery Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {deliveries.map((d) => (
                      <tr key={d.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono font-bold text-gray-900">{d.delivery_number}</td>
                        <td className="px-4 py-3 capitalize"><span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-semibold">{d.status}</span></td>
                        <td className="px-4 py-3 text-gray-600">{new Date(d.delivery_date).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* SERVICE HISTORY TAB */}
        {activeTab === 'service' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-900">Service Jobs & Call History</h3>
            {serviceJobs.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
                <ActivityIcon className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="font-medium">No service calls logged for this customer</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Job Number</th>
                      <th className="px-4 py-3 text-left font-medium">Service Type</th>
                      <th className="px-4 py-3 text-left font-medium">Priority</th>
                      <th className="px-4 py-3 text-left font-medium">Status</th>
                      <th className="px-4 py-3 text-left font-medium">Created At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {serviceJobs.map((j) => (
                      <tr key={j.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono font-bold text-gray-900">{j.job_number}</td>
                        <td className="px-4 py-3 font-medium text-gray-800">{j.service_type}</td>
                        <td className="px-4 py-3"><span className="rounded bg-amber-50 px-2 py-0.5 text-xs text-amber-800 border border-amber-200 uppercase">{j.priority}</span></td>
                        <td className="px-4 py-3 capitalize"><span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-semibold">{j.status}</span></td>
                        <td className="px-4 py-3 text-gray-600">{new Date(j.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* DOCUMENTS TAB */}
        {activeTab === 'documents' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Customer Documents & Files</h3>
                <p className="text-xs text-gray-500">Stored in private Supabase Storage bucket: <code className="bg-gray-100 px-1 rounded text-yellow-800">erp-files</code></p>
              </div>
            </div>

            <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center text-gray-500">
              <Paperclip className="mx-auto h-8 w-8 text-yellow-600 mb-2" />
              <p className="font-semibold text-gray-700">Upload Customer Contracts, VAT Certificates, or Site Maps</p>
              <p className="text-xs text-gray-400 mt-1">Files are encrypted and stored securely in the erp-files bucket.</p>
            </div>

            {attachments.length > 0 && (
              <div className="space-y-2">
                {attachments.map((file) => (
                  <div key={file.id} className="flex items-center justify-between rounded border p-3 bg-white">
                    <div className="flex items-center gap-2">
                      <Paperclip className="h-4 w-4 text-gray-400" />
                      <span className="font-medium text-sm text-gray-900">{file.file_name}</span>
                    </div>
                    <span className="text-xs text-gray-400">{new Date(file.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ACTIVITY TAB */}
        {activeTab === 'activity' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-900">Activity & Discussion Log</h3>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <textarea
                rows={3}
                placeholder="Add an internal operational note or comment for this customer..."
                className="w-full rounded border border-gray-300 p-2.5 text-sm focus:border-yellow-600 focus:outline-none bg-white"
              />
              <div className="mt-2 flex justify-end">
                <button className="rounded bg-gray-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-gray-800">
                  Post Note
                </button>
              </div>
            </div>

            {comments.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400">No operational notes recorded yet.</div>
            ) : (
              <div className="space-y-3">
                {comments.map((c) => (
                  <div key={c.id} className="rounded border border-gray-200 bg-white p-3 text-sm">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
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
      <Modal isOpen={isEditCustomerOpen} onClose={() => setIsEditCustomerOpen(false)} title="Edit Customer Account">
        <CustomerForm
          initialData={customer}
          onSuccess={() => { setIsEditCustomerOpen(false); refetchCustomer(); }}
          onCancel={() => setIsEditCustomerOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={isSiteModalOpen}
        onClose={() => setIsSiteModalOpen(false)}
        title={selectedSite ? 'Edit Site Address & Instructions' : 'Create New Customer Site'}
      >
        <SiteForm
          customerId={customerId}
          initialData={selectedSite}
          onSuccess={() => { setIsSiteModalOpen(false); refetchSites(); }}
          onCancel={() => setIsSiteModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        title={selectedContact ? 'Edit Contact Person' : 'Create New Contact Person'}
      >
        <ContactForm
          customerId={customerId}
          sites={sites}
          initialData={selectedContact}
          onSuccess={() => { setIsContactModalOpen(false); refetchContacts(); }}
          onCancel={() => setIsContactModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={isContractModalOpen}
        onClose={() => setIsContractModalOpen(false)}
        title={selectedContract ? 'Edit Service Contract / SLA' : 'Create New Service Contract / SLA'}
      >
        <ContractForm
          customerId={customerId}
          sites={sites}
          initialData={selectedContract}
          onSuccess={() => { setIsContractModalOpen(false); refetchContracts(); }}
          onCancel={() => setIsContractModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
