"use client";

import { useEffect, useState } from 'react';
import { 
  BarChart3, 
  History as HistoryIcon, 
  TrendingUp, 
  Users, 
  Activity, 
  ArrowRight,
  Zap,
  Globe2,
  Loader2
} from "lucide-react";
import Link from "next/link";
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';

interface UsageStats {
  requests_total: number;
  tokens_used: number;
  plan: string;
}

export default function DashboardPage() {
  const { token, user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchStats();
    }
  }, [token]);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/business/usage', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setStats(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || (loading && !stats)) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-atlas" />
      </div>
    );
  }

  const DASHBOARD_STATS = [
    { label: "My Requests", value: stats?.requests_total?.toLocaleString() || "0", delta: "Total used", icon: Activity, color: "text-atlas", bg: "bg-atlas/10" },
    { label: "Tokens Used", value: stats?.tokens_used?.toLocaleString() || "0", delta: "Approx", icon: Zap, color: "text-cedar", bg: "bg-cedar/10" },
    { label: "Active Plan", value: stats?.plan || "Starter", delta: "Status: Active", icon: Globe2, color: "text-saffron", bg: "bg-saffron/10" },
    { label: "Team Members", value: "1", delta: "Private Team", icon: Users, color: "text-indigo-600", bg: "bg-indigo-50" },
  ];

  return (
    <div className="space-y-10 pb-20">
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between items-start gap-6"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-cedar font-semibold uppercase tracking-wider text-xs">
            <TrendingUp size={14} />
            <span>Platform Stats</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-atlas">Ahlan, {user?.full_name?.split(' ')[0]}!</h1>
          <p className="text-slate-500 max-w-2xl text-lg">
            Monitor your Morocco Darija localization efficiency and team performance.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/localize" className="flex items-center gap-2 rounded-xl bg-atlas px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors shadow-lg shadow-atlas/20">
            <Zap size={16} />
            New Task
          </Link>
        </div>
      </motion.header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {DASHBOARD_STATS.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div 
              key={stat.label} 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card-blur group relative overflow-hidden rounded-3xl p-6 shadow-sm flex flex-col items-center text-center transition-all hover:translate-y-[-4px] hover:shadow-md"
            >
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${stat.bg} ${stat.color}`}>
                <Icon size={24} />
              </div>
              <div className="text-xs font-bold uppercase tracking-widest text-slate-400">{stat.label}</div>
              <div className="mt-1 text-3xl font-extrabold text-atlas">{stat.value}</div>
              <div className="mt-2 text-[10px] font-bold text-slate-500">{stat.delta}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Recent Activity */}
        <div className="card-blur lg:col-span-2 rounded-3xl p-8 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-atlas">Usage Activity</h2>
            <button className="text-xs font-bold text-cedar hover:underline">Full History</button>
          </div>
          <div className="space-y-4">
             <div className="flex items-center justify-center h-32 text-slate-400 text-sm border-2 border-dashed border-slate-100 rounded-2xl">
                Start localizing text to see your activity logs here.
             </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="card-blur flex flex-col rounded-3xl p-8 shadow-sm">
          <h2 className="mb-2 text-xl font-bold text-atlas">Autonomous Hub</h2>
          <p className="mb-6 text-sm text-slate-500">Monitor your AI agents and dataset health.</p>
          
          <div className="flex-1 space-y-4">
            <Link href="/agents" className="flex items-center justify-between rounded-2xl bg-white/50 p-4 border border-slate-100 hover:border-atlas transition-all">
                <div className="flex items-center gap-3">
                    <Globe2 size={18} className="text-atlas" />
                    <span className="text-sm font-bold text-atlas">Model Status</span>
                </div>
                <ArrowRight size={16} />
            </Link>
            <Link href="/billing" className="flex items-center justify-between rounded-2xl bg-white/50 p-4 border border-slate-100 hover:border-atlas transition-all">
                <div className="flex items-center gap-3">
                    <TrendingUp size={18} className="text-atlas" />
                    <span className="text-sm font-bold text-atlas">Upgrade Plan</span>
                </div>
                <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-8 rounded-2xl bg-atlas p-4 text-center">
             <p className="text-[10px] text-white/60 uppercase tracking-widest font-bold mb-1">Current Tier</p>
             <p className="text-white font-bold">{stats?.plan || 'Starter'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
