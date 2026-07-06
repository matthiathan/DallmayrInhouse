'use client';

import { useState } from 'react';
import { useCustomers } from '@/hooks/use-customers';
import { useRouter } from 'next/navigation';
import { Modal } from '@/components/ui/modal';
import { CustomerForm } from '@/components/customers/customer-form';
import { Search, Plus, Filter, RefreshCw } from 'lucide-react';
import { useBranch } from '@/components/layout/branch-provider';

export function CustomerList() {
  const router = useRouter();
  const { activeBranch } = useBranch();
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeFilter, setActiveFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState(activeBranch?.id || 'all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const { data: customers, isLoading, error, refetch } = useCustomers({
    branch_id: branchFilter,
    search: search.trim() || undefined,
    status: statusFilter,
    active: activeFilter,
  });

  const totalRecords = customers?.length || 0;
  const paginatedCustomers = customers?.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));

  return (
    <div className="space-y-4">
      {/* Filters and Actions Bar */}
      <div className="flex flex-col gap-4 rounded-lg bg-white p-4 shadow sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search no, name, VAT, email..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full rounded border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-yellow-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <select
              value={branchFilter}
              onChange={(e) => { setBranchFilter(e.target.value); setPage(1); }}
              className="rounded border border-gray-300 px-3 py-2 text-sm focus:border-yellow-600 focus:outline-none"
            >
              <option value="all">All Branches</option>
              <option value="branch-1">Johannesburg (JHB)</option>
              <option value="branch-2">Cape Town (CPT)</option>
              <option value="branch-3">Durban (KZN)</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="rounded border border-gray-300 px-3 py-2 text-sm focus:border-yellow-600 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="prospect">Prospect</option>
              <option value="suspended">Suspended</option>
              <option value="archived">Archived</option>
            </select>

            <select
              value={activeFilter}
              onChange={(e) => { setActiveFilter(e.target.value); setPage(1); }}
              className="rounded border border-gray-300 px-3 py-2 text-sm focus:border-yellow-600 focus:outline-none"
            >
              <option value="all">Active & Inactive</option>
              <option value="true">Active Only</option>
              <option value="false">Inactive Only</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            className="flex items-center gap-1 rounded border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
            title="Refresh list"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 rounded bg-yellow-600 px-4 py-2 text-sm font-medium text-white hover:bg-yellow-700 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            New Customer
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div className="overflow-hidden rounded-lg bg-white shadow">
        {isLoading ? (
          <div className="flex items-center justify-center p-12 text-gray-500">
            <RefreshCw className="mr-2 h-5 w-5 animate-spin text-yellow-600" />
            Loading customer accounts...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">
            <p className="font-medium">Error loading customers</p>
            <p className="mt-1 text-sm">{error.message}</p>
          </div>
        ) : !paginatedCustomers || paginatedCustomers.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="text-base font-medium">No customer records found</p>
            <p className="mt-1 text-sm text-gray-400">Try adjusting your search filters or create a new customer account.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-900 text-white">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-yellow-500">Number</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-yellow-500">Name / Trading As</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-yellow-500">Branch</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-yellow-500">Contact Info</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-yellow-500">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-yellow-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {paginatedCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    onClick={() => router.push(`/customers/${customer.id}`)}
                    className="cursor-pointer transition hover:bg-yellow-50/50"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-mono text-sm font-medium text-gray-900">
                      {customer.customer_number}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-gray-900">{customer.name}</div>
                      {customer.trading_name && (
                        <div className="text-xs text-gray-500">T/A: {customer.trading_name}</div>
                      )}
                      {customer.vat_number && (
                        <div className="text-xs text-gray-400">VAT: {customer.vat_number}</div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600 uppercase">
                      {customer.branch_id}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {customer.email && <div>{customer.email}</div>}
                      {customer.phone && <div className="text-xs text-gray-500">{customer.phone}</div>}
                      {!customer.email && !customer.phone && <span className="text-xs text-gray-400">No contact logged</span>}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            customer.account_status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : customer.account_status === 'prospect'
                              ? 'bg-blue-100 text-blue-800'
                              : customer.account_status === 'suspended'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {customer.account_status}
                        </span>
                        {!customer.is_active && (
                          <span className="inline-flex rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                            Inactive
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                      <span className="text-yellow-600 hover:text-yellow-800 font-semibold">View 360 →</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-6 py-3">
            <div className="text-sm text-gray-600">
              Showing <span className="font-medium">{(page - 1) * pageSize + 1}</span> to{' '}
              <span className="font-medium">{Math.min(page * pageSize, totalRecords)}</span> of{' '}
              <span className="font-medium">{totalRecords}</span> customers
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="rounded border border-gray-300 bg-white px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm font-medium text-gray-700">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="rounded border border-gray-300 bg-white px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Customer Account">
        <CustomerForm
          onSuccess={() => {
            setIsCreateOpen(false);
            refetch();
          }}
          onCancel={() => setIsCreateOpen(false)}
        />
      </Modal>
    </div>
  );
}

