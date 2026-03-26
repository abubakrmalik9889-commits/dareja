"use client";

import { useEffect, useState } from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
    TrendingUp,
    Zap,
    Users,
    AlertCircle,
    Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { SkeletonCard, SkeletonChart } from '@/components/Skeletons';
import { EmptyState } from '@/components/EmptyState';

interface UsageStats {
    plan: string;
    requests: { used: number; limit: number | string };
    tokens: { used: number; limit: number | string };
    rate_limit_per_minute: number | string;
    month: string;
}

interface DailyUsage {
    date: string;
    requests: number;
    tokens: number;
}

export default function AnalyticsPage() {
    const { token } = useAuth();
    const { addToast } = useToast();
    const [stats, setStats] = useState<UsageStats | null>(null);
    const [history, setHistory] = useState<DailyUsage[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) fetchData();
    }, [token]);

    const fetchData = async () => {
        try {
            const [statsRes, historyRes] = await Promise.all([
                fetch('/api/premium/usage-stats', {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch('/api/premium/usage-history?days=30', {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            if (statsRes.ok) {
                setStats(await statsRes.json());
            } else {
                addToast('Failed to load usage stats', 'error');
            }

            if (historyRes.ok) {
                setHistory(await historyRes.json());
            } else {
                addToast('Failed to load usage history', 'error');
            }
        } catch (error) {
            addToast('Error loading analytics', 'error');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-10 pb-20">
                <header className="space-y-4">
                    <div className="flex items-center gap-2 text-atlas font-semibold uppercase tracking-wider text-xs">
                        <Zap size={14} />
                        <span>Premium Analytics</span>
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-atlas dark:text-slate-100">Usage & Billing</h1>
                    <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-lg">
                        Real-time monitoring of your API usage, team performance, and billing.
                    </p>
                </header>

                <div className="grid gap-6 md:grid-cols-3">
                    {[...Array(3)].map((_, i) => (
                        <SkeletonCard key={i} />
                    ))}
                </div>

                <SkeletonChart />
            </div>
        );
    }

    if (!stats) {
        return (
            <EmptyState
                icon={AlertCircle}
                title="No Data Available"
                description="Unable to load your usage statistics. Please try again."
                action={{ label: 'Retry', onClick: fetchData }}
            />
        );
    }

    return (
        <div className="space-y-10 pb-20">
            <header className="space-y-4">
                <div className="flex items-center gap-2 text-atlas font-semibold uppercase tracking-wider text-xs">
                    <Zap size={14} />
                    <span>Premium Analytics</span>
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight text-atlas dark:text-slate-100">Usage & Billing</h1>
                <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-lg">
                    Real-time monitoring of your API usage, team performance, and billing.
                </p>
            </header>

            {/* Key Metrics */}
            <div className="grid gap-6 md:grid-cols-3">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card-blur rounded-[32px] p-8 shadow-sm dark:bg-slate-800 dark:border dark:border-slate-700"
                >
                    <div className="flex items-start justify-between mb-4">
                        <div className="h-12 w-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                            <Users size={24} />
                        </div>
                    </div>
                    <div className="text-4xl font-black text-atlas dark:text-slate-100 mb-2">
                        {stats.requests.used.toLocaleString()}
                    </div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4">
                        Requests This Month
                    </p>
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-700 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        Limit: {typeof stats.requests.limit === 'number' ? stats.requests.limit.toLocaleString() : stats.requests.limit}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="card-blur rounded-[32px] p-8 shadow-sm dark:bg-slate-800 dark:border dark:border-slate-700"
                >
                    <div className="flex items-start justify-between mb-4">
                        <div className="h-12 w-12 bg-amber-50 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400">
                            <Zap size={24} />
                        </div>
                    </div>
                    <div className="text-4xl font-black text-atlas dark:text-slate-100 mb-2">
                        {(stats.tokens.used).toLocaleString()}
                    </div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4">
                        Tokens Used
                    </p>
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-700 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        Limit: {typeof stats.tokens.limit === 'number' ? stats.tokens.limit.toLocaleString() : stats.tokens.limit}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="card-blur rounded-[32px] p-8 shadow-sm dark:bg-slate-800 dark:border dark:border-slate-700"
                >
                    <div className="flex items-start justify-between mb-4">
                        <div className="h-12 w-12 bg-cedar-50 dark:bg-cedar/10 rounded-2xl flex items-center justify-center text-cedar dark:text-cedar-light">
                            <TrendingUp size={24} />
                        </div>
                    </div>
                    <div className="text-3xl font-black text-atlas dark:text-slate-100 mb-2">
                        {stats.plan}
                    </div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4">
                        Current Plan
                    </p>
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-700 text-[11px] font-bold text-cedar dark:text-cedar-light">
                        {typeof stats.rate_limit_per_minute === 'number' ? stats.rate_limit_per_minute : '∞'} req/min
                    </div>
                </motion.div>
            </div>

            {/* Usage Chart */}
            {history.length > 0 ? (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card-blur rounded-[32px] p-8 shadow-sm dark:bg-slate-800 dark:border dark:border-slate-700"
                >
                    <div className="mb-8">
                        <h2 className="text-2xl font-black text-atlas dark:text-slate-100 mb-2 flex items-center gap-2">
                            <Calendar size={24} />
                            30-Day Trend
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Daily request and token usage</p>
                    </div>

                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={history}>
                            <defs>
                                <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#4A5568" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#4A5568" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                            <XAxis dataKey="date" stroke="#999" />
                            <YAxis stroke="#999" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#fff',
                                    border: '1px solid #e0e0e0',
                                    borderRadius: '8px'
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="requests"
                                stroke="#4A5568"
                                fillOpacity={1}
                                fill="url(#colorRequests)"
                                name="Requests"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </motion.div>
            ) : (
                <EmptyState
                    icon={TrendingUp}
                    title="No Usage History"
                    description="Your usage data will appear here over the next 30 days."
                />
            )}

            {/* Rate Limit Info */}
            <div className="card-blur rounded-[32px] p-8 shadow-sm border-2 border-amber-100 dark:border-amber-900 bg-amber-50/30 dark:bg-amber-900/10">
                <div className="flex gap-4">
                    <AlertCircle className="h-6 w-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div className="space-y-2">
                        <h3 className="font-bold text-amber-900 dark:text-amber-100">Rate Limiting Active</h3>
                        <p className="text-sm text-amber-800 dark:text-amber-200">
                            Your plan allows up to <strong>{stats.rate_limit_per_minute}</strong> requests per minute. Requests exceeding this limit will be throttled.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
