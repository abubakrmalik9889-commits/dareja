"use client";

import { useState } from 'react';
import { Languages, Info, Sparkles, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

type LocalizeResponse = {
    localized_text: string;
    confidence: number;
    model: string;
};

export default function LocalizePage() {
    const { token } = useAuth();
    const { addToast } = useToast();
    const [text, setText] = useState('Fast delivery available nationwide.');
    const [apiKey, setApiKey] = useState('');
    const [output, setOutput] = useState('');
    const [model, setModel] = useState('');
    const [confidence, setConfidence] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);

    const runLocalize = async () => {
        setLoading(true);
        try {
            setModel('');
            setConfidence(null);
            const headers: Record<string, string> = {
                'Content-Type': 'application/json'
            };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            if (apiKey.trim()) {
                headers['X-API-Key'] = apiKey.trim();
            }

            const res = await fetch('/api/localize', {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    text,
                    source_language: 'English',
                    target_language: 'Moroccan Darija',
                    tone: 'neutral'
                })
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                const message = typeof err?.detail === 'string' ? err.detail : 'Localization failed.';
                setOutput(message);
                addToast(message, 'error');
                return;
            }

            const data = (await res.json()) as LocalizeResponse;
            setOutput(data.localized_text || 'No response');
            setModel(data.model || '');
            setConfidence(typeof data.confidence === 'number' ? data.confidence : null);
            addToast('Localization successful!', 'success', 2000);
        } catch (error) {
            const errorMsg = 'Localization failed.';
            setOutput(errorMsg);
            addToast(errorMsg, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 pb-20">
            <header className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-cedar font-semibold uppercase tracking-wider text-xs">
                    <Sparkles size={14} />
                    <span>Translation Hub</span>
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight text-atlas dark:text-slate-100">Darija Localization</h1>
                <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-lg">
                    Transform your English content into natural Moroccan Darija using our fine-tuned autonomous engine.
                </p>
            </header>

            <div className="grid gap-8 lg:grid-cols-2">
                {/* Input Section */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="card-blur rounded-3xl p-8 shadow-sm dark:bg-slate-800 dark:border dark:border-slate-700"
                >
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-atlas dark:text-slate-100 mb-2">Source Text (English)</label>
                            <textarea
                                className="w-full min-h-[200px] rounded-2xl border border-slate-200 dark:border-slate-600 bg-white/50 dark:bg-slate-700/50 p-4 text-atlas dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-atlas dark:focus:border-atlas focus:outline-none transition-colors"
                                placeholder="Enter text to localize..."
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-atlas dark:text-slate-100 mb-2 flex items-center gap-2">
                                API Access Key
                                <div className="group relative">
                                    <Info size={14} className="text-slate-400 dark:text-slate-500 cursor-help" />
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 rounded-lg bg-atlas dark:bg-slate-900 p-2 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                        Use your API key for higher limits and custom fine-tuning.
                                    </div>
                                </div>
                            </label>
                            <input
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-white/50 dark:bg-slate-700/50 p-3 text-atlas dark:text-slate-100 focus:border-atlas dark:focus:border-atlas outline-none transition-colors"
                                placeholder="API-XXXXXXXXXXXXXXXX"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                            />
                        </div>

                        <button
                            className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-atlas py-4 font-bold text-white transition-all hover:bg-slate-800 dark:hover:bg-slate-900 disabled:opacity-50"
                            onClick={runLocalize}
                            disabled={loading}
                        >
                            {loading ? (
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                            ) : (
                                <>
                                    <span>Begin Localization</span>
                                    <Send size={18} className="transition-transform group-hover:translate-x-1" />
                                </>
                            )}
                        </button>
                    </div>
                </motion.section>

                {/* Output Section */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="flex flex-col gap-6"
                >
                    <div className="card-blur flex-1 rounded-3xl border-cedar/20 dark:border-cedar/10 p-8 shadow-sm dark:bg-slate-800 dark:border dark:border-slate-700">
                        <div className="flex items-center justify-between mb-6">
                            <span className="text-xs font-bold uppercase tracking-widest text-cedar dark:text-cedar-light">Moroccan Darija Output</span>
                            {confidence !== null && (
                                <div className="flex items-center gap-1.5 rounded-full bg-cedar/10 dark:bg-cedar/20 px-3 py-1 text-xs font-bold text-cedar dark:text-cedar-light">
                                    <Sparkles size={12} />
                                    {Math.round(confidence * 100)}% Match
                                </div>
                            )}
                        </div>
                        <div className="rtl min-h-[160px] text-2xl font-semibold leading-relaxed text-atlas dark:text-slate-100">
                            {output || <span className="text-slate-300 dark:text-slate-600">Ziz... awaiting input...</span>}
                        </div>

                        {model && (
                            <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                                <span className="text-xs text-slate-400 dark:text-slate-500">Model Engine</span>
                                <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">{model}</span>
                            </div>
                        )}
                    </div>

                    <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 p-6 text-center">
                        <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                            "Natural translation focuses on preserving flavor and local context over literal conversion."
                        </p>
                    </div>
                </motion.section>
            </div>
        </div>
    );
}
