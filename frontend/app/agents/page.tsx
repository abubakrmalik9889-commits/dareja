"use client";

import { useEffect, useState } from 'react';
import {
  Bot,
  Database,
  TrendingUp,
  Activity,
  Sparkles,
  ChevronRight,
  Zap,
  Clock,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface QualityStatus {
  total_requests: number;
  requests_current_hour: number;
  quality_score: number;
  timestamp: string;
  status: string;
}

export default function AgentsPage() {
  const { token } = useAuth();
  const { addToast } = useToast();
  const [quality, setQuality] = useState<QualityStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [runningCollect, setRunningCollect] = useState(false);
  const [runningTrain, setRunningTrain] = useState(false);

  useEffect(() => {
    if (token) fetchQuality();
  }, [token]);

  const fetchQuality = async () => {
    try {
      const res = await fetch('/api/agents/quality', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setQuality(await res.json());
        addToast('Quality status loaded', 'success', 2000);
      } else {
        addToast('Failed to load quality status', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const runAction = async (endpoint: string, setter: (val: boolean) => void) => {
    setter(true);
    try {
      const res = await fetch(`/api/agents/${endpoint}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        addToast(`${endpoint === 'collect' ? 'Collection' : 'Training'} initiated successfully!`, 'success');
      } else {
        addToast(`Failed to run ${endpoint}`, 'error');
      }
      await fetchQuality();
    } catch (error) {
      addToast('Error running action', 'error');
    } finally {
      setter(false);
    }
  };

  if (loading && !quality) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-atlas" />
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between items-start gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-atlas dark:text-slate-100 font-semibold uppercase tracking-wider text-xs">
            <Bot size={14} />
            <span>Autonomous Intelligence</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-atlas dark:text-slate-100">AI Management</h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-lg">
            Monitor and trigger your autonomous Moroccan Darija training loops.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchQuality}
            className="rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-3 text-atlas dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Quality Card */}
        <div className="card-blur lg:col-span-1 flex flex-col items-center justify-center p-12 text-center rounded-[40px] shadow-sm relative overflow-hidden dark:bg-slate-800 dark:border dark:border-slate-700">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Sparkles size={120} className="text-cedar transition-all animate-pulse" />
          </div>

          <div className="relative text-[80px] font-black text-atlas dark:text-slate-100 leading-none">
            {quality ? Math.round(quality.quality_score * 100) : '--'}
            <span className="text-3xl text-cedar dark:text-cedar-light">%</span>
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Current Quality Index</p>
          <div className="mt-8 flex items-center gap-2 text-[10px] font-bold text-cedar dark:text-cedar-light bg-cedar/10 dark:bg-cedar/20 px-4 py-1.5 rounded-full">
            <TrendingUp size={12} />
            OPTIMAL PERFORMANCE
          </div>
        </div>

        {/* Stats Grid */}
        <div className="lg:col-span-2 grid gap-6 sm:grid-cols-2">
          <div className="card-blur rounded-3xl p-8 shadow-sm flex flex-col justify-between dark:bg-slate-800 dark:border dark:border-slate-700">
            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                <Database size={24} />
              </div>
              <h3 className="text-4xl font-black text-atlas dark:text-slate-100">{quality?.total_requests?.toLocaleString() || '0'}</h3>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-1">Requests Tracked</p>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-[11px] font-bold">
              <span className="text-slate-500 dark:text-slate-400">Threshold: 1,000</span>
              <span className="text-atlas dark:text-slate-100">Running Fine</span>
            </div>
          </div>

          <div className="card-blur rounded-3xl p-8 shadow-sm flex flex-col justify-between dark:bg-slate-800 dark:border dark:border-slate-700">
            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
                <Clock size={24} />
              </div>
              <h3 className="text-lg font-bold text-atlas dark:text-slate-100">Last Update</h3>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 mt-1">
                {quality?.timestamp ? new Date(quality.timestamp).toLocaleString() : '--'}
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700 flex items-center gap-2 text-xs font-bold text-atlas dark:text-slate-100">
              <Activity size={14} className="animate-pulse text-cedar" />
              <span>Hourly requests: {quality?.requests_current_hour || 0}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Action 1: Collect */}
        <section className="card-blur rounded-[32px] p-8 shadow-sm border border-transparent hover:border-atlas dark:border dark:border-slate-700 dark:hover:border-atlas transition-all dark:bg-slate-800">
          <div className="flex items-start justify-between mb-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-atlas dark:text-slate-100">Data Collection</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Autonomous agents crawl Moroccan social media (Facebook/Reddit/X) for fresh Darija patterns.</p>
            </div>
            <div className="h-12 w-12 bg-white dark:bg-slate-700 rounded-2xl border border-slate-100 dark:border-slate-600 flex items-center justify-center text-atlas dark:text-slate-100">
              <RefreshCw size={24} />
            </div>
          </div>

          <button
            onClick={() => runAction('collect', setRunningCollect)}
            disabled={runningCollect}
            className="group w-full flex items-center justify-center gap-3 rounded-2xl bg-atlas p-6 text-sm font-bold text-white transition-all hover:bg-slate-800 dark:hover:bg-slate-900 disabled:opacity-50"
          >
            {runningCollect ? (
              <Loader2 className="animate-spin h-5 w-5" />
            ) : (
              <>
                <span>Trigger Manual Collection</span>
                <ChevronRight size={18} className="transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </section>

        {/* Action 2: Train */}
        <section className="card-blur rounded-[32px] p-8 shadow-sm border border-transparent hover:border-cedar dark:border dark:border-slate-700 dark:hover:border-cedar transition-all dark:bg-slate-800">
          <div className="flex items-start justify-between mb-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-atlas dark:text-slate-100">LoRA Retraining</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Fine-tune the production model using the newly cleaned dataset to ensure maximum dialect accuracy.</p>
            </div>
            <div className="h-12 w-12 bg-white dark:bg-slate-700 rounded-2xl border border-slate-100 dark:border-slate-600 flex items-center justify-center text-atlas dark:text-slate-100">
              <Zap size={24} />
            </div>
          </div>

          <button
            onClick={() => runAction('train', setRunningTrain)}
            disabled={runningTrain}
            className="group w-full flex items-center justify-center gap-3 rounded-2xl bg-cedar dark:bg-cedar-dark p-6 text-sm font-bold text-white transition-all hover:bg-slate-700 dark:hover:opacity-90 disabled:opacity-50"
          >
            {runningTrain ? (
              <Loader2 className="animate-spin h-5 w-5" />
            ) : (
              <>
                <span>Initiate Training Pipeline</span>
                <ChevronRight size={18} className="transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </section>
      </div>
    </div>
  );
}
