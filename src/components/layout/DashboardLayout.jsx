import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Layers,
  LayoutDashboard,
  Menu,
  Rocket,
  X,
} from 'lucide-react';
import Logo from '../common/Logo';
import MockDataNotice from '../common/MockDataNotice';

const SIDEBAR_ITEMS = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Infrastructure', to: '/dashboard/infrastructure', icon: Layers },
  { label: 'Deployment', to: '/dashboard/deployment', icon: Rocket },
  { label: 'Monitoring', to: '/dashboard/monitoring', icon: Activity },
];

const ROUTE_META = {
  '/dashboard': {
    title: 'Overview',
    description: 'Essential status summary and recent DevOps activity.',
  },
  '/dashboard/infrastructure': {
    title: 'Infrastructure',
    description: 'Terraform provisioning and Docker container configuration.',
  },
  '/dashboard/deployment': {
    title: 'Deployment',
    description: 'Ansible playbook execution and application rollout status.',
  },
  '/dashboard/monitoring': {
    title: 'Monitoring',
    description: 'Nagios Core service checks and website HTTP health.',
  },
};

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const currentMeta = ROUTE_META[location.pathname] || {
    title: 'Dashboard',
    description: 'Netscope DevOps Monitor',
  };

  const renderNavLinks = (onNavigate = undefined) => (
    <nav className="space-y-1.5 px-3 py-5" aria-label="Dashboard Sidebar">
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                  : 'text-slate-600 hover:bg-blue-50/70 hover:text-blue-700'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200/80 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-slate-100 px-5">
          <Logo to="/" size="sm" />
        </div>

        <div className="flex-1">{renderNavLinks()}</div>

        <div className="border-t border-slate-100 p-4">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
              <Logo to="/" size="sm" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1">{renderNavLinks(() => setSidebarOpen(false))}</div>
            <div className="border-t border-slate-100 p-4">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-blue-50/60 hover:text-blue-700"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Home</span>
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-slate-200/80 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
                aria-label="Open navigation sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-navy-900 sm:text-xl">
                  {currentMeta.title}
                </h1>
                <p className="text-xs text-slate-500">{currentMeta.description}</p>
              </div>
            </div>

            <MockDataNotice compact />
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <MockDataNotice />
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
