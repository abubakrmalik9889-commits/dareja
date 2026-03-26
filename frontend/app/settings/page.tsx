"use client";

import { useEffect, useState } from 'react';
import {
  Key,
  Plus,
  Trash2,
  Copy,
  Check,
  Activity,
  AlertCircle,
  Loader2,
  Lock,
  Menu
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface ApiKey {
  id: number;
  name: string;
  key_preview: string;
  is_active: boolean;
  created_at: string;
}

export default function ApiKeysPage() {
  const { token, loading: authLoading } = useAuth();
  const { addToast } = useToast();
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  useEffect(() => {
    if (token) fetchKeys();
  }, [token]);

  const fetchKeys = async () => {
    try {
      const res = await fetch('/api/business/api-keys', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setKeys(data.items);
        addToast('API keys loaded', 'success', 2000);
      } else {
        addToast('Failed to load API keys', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const createKey = async () => {
    const name = prompt("Enter a name for your API key:", "Production-Key");
    if (!name) return;

    setCreating(true);
    try {
      const res = await fetch(`/api/business/api-keys?name=${encodeURIComponent(name)}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNewKey(data.api_key);
        addToast('API key generated successfully!', 'success');
        await fetchKeys();
      } else {
        addToast('Failed to create API key', 'error');
      }
    } finally {
      setCreating(false);
    }
  };

  const copyToClipboard = (text: string, id?: number) => {
    navigator.clipboard.writeText(text);
    if (id !== undefined) {
      setCopied(id);
      addToast('Key copied to clipboard!', 'success', 2000);
      setTimeout(() => setCopied(null), 2000);
    } else {
      addToast('Key copied to clipboard! Save it safely, you won\'t be able to see it again.', 'warning');
    }
  };

  if (authLoading || (loading && keys.length === 0)) {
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
            <Lock size={14} />
            <span>Developer Access</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-atlas dark:text-slate-100">API Access Keys</h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-lg">
            Manage your credentials for programmatic access to the Darija localization engine.
          </p>
        </div>
        <button
          onClick={createKey}
          disabled={creating}
          className="flex items-center gap-2 rounded-xl bg-atlas px-6 py-3 text-sm font-bold text-white hover:bg-slate-800 dark:hover:bg-slate-900 transition-colors shadow-lg shadow-atlas/20 disabled:opacity-50"
        >
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus size={18} />}
          <span>Generate New Key</span>
        </button>
      </header>

      <AnimatePresence>
        {newKey && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="card-blur bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-900/50 border-2 rounded-3xl p-8 shadow-sm relative overflow-hidden"
          >
            <div className="flex items-start gap-4 mb-4">
              <div className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 p-2 rounded-xl">
                <AlertCircle size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-amber-900 dark:text-amber-100">New Key Created</h3>
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  Please copy your key now. For security reasons, you cannot see it again after closing this notice.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white dark:bg-slate-700 border border-amber-200 dark:border-amber-900/50 p-4 rounded-xl font-mono text-xs overflow-x-auto text-atlas dark:text-slate-100">
              <span className="flex-1 select-all">{newKey}</span>
              <button
                onClick={() => copyToClipboard(newKey)}
                className="bg-atlas text-white p-2 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-900 transition-colors flex items-center gap-2 shrink-0"
              >
                <Copy size={16} />
                <span>Copy Key</span>
              </button>
            </div>
            <button
              onClick={() => setNewKey(null)}
              className="mt-6 text-sm font-bold text-amber-700 dark:text-amber-400 hover:underline"
            >
              I've saved it securely
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="card-blur rounded-[40px] shadow-sm overflow-hidden dark:bg-slate-800 dark:border dark:border-slate-700">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700">
                <th className="px-8 py-6 text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Name</th>
                <th className="px-8 py-6 text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Key Preview</th>
                <th className="px-8 py-6 text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Created</th>
                <th className="px-8 py-6 text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Status</th>
                <th className="px-8 py-6 text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {keys.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-slate-400 dark:text-slate-500 font-medium italic">
                    You haven't generated any API keys yet.
                  </td>
                </tr>
              ) : (
                keys.map((key) => (
                  <tr key={key.id} className="border-b border-slate-50 dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="px-8 py-5 text-sm font-bold text-atlas dark:text-slate-100">{key.name}</td>
                    <td className="px-8 py-5 text-sm font-mono text-slate-500 dark:text-slate-400">{key.key_preview}</td>
                    <td className="px-8 py-5 text-sm text-slate-500 dark:text-slate-400">{new Date(key.created_at).toLocaleDateString()}</td>
                    <td className="px-8 py-5">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${key.is_active ? 'bg-cedar/10 dark:bg-cedar/20 text-cedar dark:text-cedar-light' : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500'}`}>
                        {key.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => copyToClipboard(key.key_preview, key.id)}
                          className="p-2 text-slate-400 dark:text-slate-500 hover:text-atlas dark:hover:text-slate-200 transition-all"
                        >
                          {copied === key.id ? <Check size={18} className="text-cedar" /> : <Copy size={18} />}
                        </button>
                        <button className="p-2 text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-all">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-[32px] bg-slate-100/50 dark:bg-slate-800 p-8 border-2 border-dashed border-slate-200 dark:border-slate-700">
        <div className="flex gap-4 items-start max-w-2xl">
          <div className="bg-atlas dark:bg-slate-700 text-white dark:text-slate-100 p-3 rounded-2xl shrink-0">
            <Activity size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-atlas dark:text-slate-100 mb-2">Usage Limit Enforcement</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Your keys are subject to the rate limits of your current plan. The **Starter** plan allows up to 1,000 monthly requests. Upgrading to **Pro** increases your limit to 50,000 requests with priority routing.
            </p>
            <Link href="/billing" className="mt-4 inline-flex items-center text-sm font-bold text-atlas dark:text-slate-200 hover:underline">
              Compare plan limits
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
