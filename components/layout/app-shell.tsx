'use client';

import React from 'react';
import { useAuth } from '../auth/auth-provider';
import { useBranch } from './branch-provider';
import { supabase } from '@/lib/supabase/client';
import { useRouter, usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Wrench,
  Warehouse,
  ShoppingCart,
  Truck,
  Activity,
  Settings,
  LogOut,
  ChevronDown,
  ShieldAlert,
} from 'lucide-react';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { activeBranch, branches, setActiveBranch, isHQUser } = useBranch();
  const router = useRouter();
  const pathname = usePathname();

  const handleSignOut = async () => {
    await supabase().auth.signOut();
    router.push('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Customers 360', path: '/customers', icon: Building2 },
    { name: 'Machine Register', path: '/machines', icon: Wrench },
    { name: 'Warehouse', path: '/warehouse', icon: Warehouse },
    { name: 'Sales Orders', path: '/orders', icon: ShoppingCart },
    { name: 'Deliveries', path: '/deliveries', icon: Truck },
    { name: 'Service & Calls', path: '/service', icon: Activity },
    { name: 'Administration', path: '/administration', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1A1A1A] text-white flex flex-col shrink-0 shadow-xl z-20">
        <div className="p-5 border-b border-gray-800 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-yellow-600 flex items-center justify-center font-extrabold text-white text-lg shadow-md">
            D
          </div>
          <div>
            <div className="text-lg font-black tracking-tight text-white leading-none">Dallmayr</div>
            <div className="text-[10px] font-bold tracking-widest text-yellow-500 uppercase mt-1">
              Operations ERP
            </div>
          </div>
        </div>

        {/* Branch Selector */}
        <div className="p-4 border-b border-gray-800 bg-black/20">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
            Active Branch Jurisdiction
          </label>
          {branches.length > 0 ? (
            <div className="relative">
              <select
                value={activeBranch?.id || ''}
                onChange={(e) => {
                  const selected = branches.find((b) => b.id === e.target.value);
                  if (selected) setActiveBranch(selected);
                }}
                disabled={!isHQUser && branches.length <= 1}
                className="w-full appearance-none rounded bg-gray-800 border border-gray-700 px-3 py-1.5 text-xs font-semibold text-yellow-400 focus:border-yellow-500 focus:outline-none disabled:opacity-80"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-2 h-3.5 w-3.5 text-gray-400" />
            </div>
          ) : (
            <div className="text-xs font-semibold text-yellow-500 bg-gray-800 px-3 py-1.5 rounded">
              HQ / Standard Branch
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path || (item.path !== '/' && pathname.startsWith(item.path));
            return (
              <button
                key={item.name}
                onClick={() => router.push(item.path)}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-yellow-600 text-white shadow-md'
                    : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-yellow-500'}`} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-gray-800 bg-black/30">
          <div className="flex items-center justify-between">
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-white truncate">{user?.email || 'Authenticated User'}</div>
              <div className="text-[10px] text-yellow-500 font-mono uppercase">
                Role: {user?.user_metadata?.role || 'Operator'}
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="rounded p-1.5 text-gray-400 hover:bg-red-900/40 hover:text-red-300 transition"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 border-b border-gray-200 bg-white px-6 flex items-center justify-between shadow-xs shrink-0 z-10">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Current Scope:</span>
            <span className="rounded-full bg-yellow-100 border border-yellow-300 px-3 py-0.5 text-xs font-extrabold text-yellow-900">
              {activeBranch ? `${activeBranch.name} (${activeBranch.code})` : 'All Branches (HQ)'}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-gray-600">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
              Supabase Live Connection
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-100">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
