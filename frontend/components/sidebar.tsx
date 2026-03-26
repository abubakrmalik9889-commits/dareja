"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Languages,
  LayoutDashboard,
  Megaphone,
  Bot,
  Database,
  Settings,
  CreditCard,
  MessageSquareText,
  Menu,
  X,
  LogOut,
  User as UserIcon,
  TrendingUp,
  Webhook
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ThemeToggle } from '@/context/ThemeContext';

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Localization', href: '/localize', icon: Languages },
  { name: 'Marketing Copy', href: '/marketing', icon: Megaphone },
  { name: 'Chatbot Engine', href: '/chatbot', icon: MessageSquareText },
  { name: 'AI Agents', href: '/agents', icon: Bot },
  { name: 'Dataset Hub', href: '/datasets', icon: Database },
];

const SECONDARY_NAV = [
  { name: 'Analytics', href: '/analytics', icon: TrendingUp },
  { name: 'Webhooks', href: '/webhooks', icon: Webhook },
  { name: 'Billing', href: '/billing', icon: CreditCard },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout, loading } = useAuth();

  // Hide sidebar on auth pages or if loading/no user
  if (['/login', '/signup'].includes(pathname) || (!user && !loading)) {
    return null;
  }

  return (
    <>
      {/* Mobile Toggle */}
      <button
        className="fixed top-4 left-4 z-50 rounded-lg bg-atlas p-2 text-white md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar Container */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-[var(--sidebar-w)] transform border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 transition-transform duration-300 ease-in-out md:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex h-full flex-col p-6">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-atlas text-white shadow-lg shadow-slate-200 dark:shadow-slate-800">
              <Languages size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-atlas dark:text-slate-100">Darija AI</span>
          </div>

          <nav className="flex-1 space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`
                    group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200
                    ${isActive
                      ? 'bg-atlas text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-atlas'}
                  `}
                >
                  <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-atlas'} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <nav className="mt-8 border-t border-slate-100 dark:border-slate-700 pt-6 space-y-1 pb-4">
            {SECONDARY_NAV.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`
                    group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200
                    ${isActive
                      ? 'bg-atlas text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-atlas'}
                  `}
                >
                  <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-atlas'} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Profile Section */}
          <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-3 mb-4 px-2">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                <UserIcon size={20} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold text-atlas dark:text-slate-100 truncate">{user?.full_name}</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate uppercase tracking-widest">{user?.role}</span>
              </div>
            </div>
            <div className="flex gap-2 mb-3">
              <ThemeToggle />
              <button
                onClick={logout}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                title="Sign out"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-atlas/20 backdrop-blur-sm md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
