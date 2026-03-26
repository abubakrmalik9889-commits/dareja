"use client";

import { useState } from 'react';
import { Megaphone, Sparkles, Send, Copy, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

type LocalizeResponse = {
    localized_text: string;
    confidence: number;
    model: string;
};

export default function MarketingPage() {
    const { token } = useAuth();
    const { addToast } = useToast();
    const [text, setText] = useState('Experience luxury like never before with our new collection.');
    const [apiKey, setApiKey] = useState('');
    const [output, setOutput] = useState('');
    const [model, setModel] = useState('');
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const runMarketing = async () => {
        setLoading(true);
        try {
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            if (apiKey.trim()) headers['X-API-Key'] = apiKey.trim();

            const res = await fetch('/api/marketing-copy', {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    text,
                    source_language: 'English',
                    target_language: 'Moroccan Darija',
                    tone: 'marketing'
                })
            });

            if (!res.ok) {
                const errorMsg = 'Failed to generate marketing copy.';
                setOutput(errorMsg);
                addToast(errorMsg, 'error');
                return;
            }

            const data = (await res.json()) as LocalizeResponse;
            setOutput(data.localized_text || 'No response');
            setModel(data.model || '');
            addToast('Copy generated successfully!', 'success', 2000);
        } catch (error) {
            const errorMsg = 'Generation failed.';
            setOutput(errorMsg);
            addToast(errorMsg, 'error');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(output);
        setCopied(true);
        addToast('Copied to clipboard!', 'success', 2000);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="space-y-8 pb-20">
            <header className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-saffron font-semibold uppercase tracking-wider text-xs">
                    <Megaphone size={14} />
                    <span>Creative Engine</span>
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight text-atlas dark:text-slate-100">Marketing Copy</h1>
                <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-lg">
                    Generate persuasive Moroccan Darija ads, social posts, and product descriptions that resonate with locals.
                </p>
            </header>

            <div className="grid gap-8 lg:grid-cols-5">
                <div className="lg:col-span-3 space-y-6">
                    <section className="card-blur rounded-3xl p-8 shadow-sm dark:bg-slate-800 dark:border dark:border-slate-700">
                        <label className="block text-sm font-semibold text-atlas dark:text-slate-100 mb-4">Core Message / Product Info</label>
                        <textarea
                            className="w-full min-h-[150px] rounded-2xl border border-slate-200 dark:border-slate-600 bg-white/50 dark:bg-slate-700/50 p-4 text-atlas dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-atlas dark:focus:border-atlas focus:outline-none transition-colors"
                            placeholder="Enter your product details or marketing hook..."
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                        />

                        <div className="mt-6 flex items-center justify-between gap-4">
                            <input
                                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-600 bg-white/50 dark:bg-slate-700/50 p-3 text-sm text-atlas dark:text-slate-100 focus:border-atlas dark:focus:border-atlas outline-none transition-colors"
                                placeholder="Optional: API Key"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                            />
                            <button
                                className="group flex items-center justify-center gap-2 rounded-xl bg-atlas px-8 py-3 font-bold text-white transition-all hover:bg-slate-800 dark:hover:bg-slate-900 disabled:opacity-50"
                                onClick={runMarketing}
                                disabled={loading}
                            >
                                {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : "Generate"}
                            </button>
                        </div>
                    </section>

                    <div className="rounded-2xl bg-saffron/5 dark:bg-saffron/10 border border-saffron/20 dark:border-saffron/30 p-6 flex items-start gap-4">
                        <div className="rounded-full bg-saffron/10 dark:bg-saffron/20 p-2 text-saffron shrink-0">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-atlas dark:text-slate-100 text-sm">Pro Tip</h3>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                                For best results, include cultural context like "L'khout" or "Salam" in your source text to guide the AI's creativity.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <motion.section
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="card-blur h-full rounded-3xl border-2 border-dashed border-saffron/30 dark:border-saffron/20 p-8 shadow-sm flex flex-col dark:bg-slate-800"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <span className="text-xs font-bold uppercase tracking-widest text-saffron dark:text-saffron-light">Generated Copy</span>
                            {output && (
                                <button
                                    onClick={copyToClipboard}
                                    className="p-2 text-slate-400 dark:text-slate-500 hover:text-atlas dark:hover:text-slate-200 transition-colors"
                                >
                                    {copied ? <Check size={18} className="text-cedar" /> : <Copy size={18} />}
                                </button>
                            )}
                        </div>

                        <div className="rtl flex-1 min-h-[200px] text-xl font-bold leading-relaxed text-atlas dark:text-slate-100">
                            {output || <span className="text-slate-300 dark:text-slate-600 italic font-normal">Your creative copy will appear here...</span>}
                        </div>

                        {model && (
                            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700 italic text-[10px] text-slate-400 dark:text-slate-500 text-right">
                                Generated by {model}
                            </div>
                        )}
                    </motion.section>
                </div>
            </div>
        </div>
    );
}
