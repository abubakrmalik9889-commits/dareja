"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Languages, Mail, Lock, LogIn, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { validateEmail, validatePassword } from '@/lib/validation';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setEmailError('');
        setPasswordError('');

        const emailValidation = validateEmail(email);
        if (emailValidation) {
            setEmailError(emailValidation.message);
            return;
        }

        const passwordValidation = validatePassword(password);
        if (passwordValidation) {
            setPasswordError(passwordValidation.message);
            return;
        }

        setLoading(true);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/business/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();
            if (res.ok) {
                localStorage.setItem('access_token', data.access_token);
                window.location.href = '/';
            } else {
                setError(data.detail || 'Login failed. Please check your credentials.');
            }
        } catch {
            setError('Connection failed. Is the server running?');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-dune dark:bg-slate-900 p-4 overflow-y-auto">
            <div className="gradient-mesh absolute inset-0 opacity-40 dark:opacity-20" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card-blur relative z-10 w-full max-w-md overflow-hidden rounded-[40px] p-6 sm:p-8 md:p-12 shadow-2xl dark:bg-slate-800 dark:border dark:border-slate-700 my-auto"
            >
                <div className="mb-10 text-center">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-atlas text-white shadow-xl">
                        <Languages size={32} />
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-atlas dark:text-slate-100">Welcome Back</h1>
                    <p className="mt-2 text-slate-500 dark:text-slate-400">Sign in to your Darija AI platform</p>
                </div>

                {error && (
                    <div className="mb-6 flex items-center gap-3 rounded-2xl bg-red-50 dark:bg-red-900/20 p-4 text-sm font-medium text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Email Address</label>
                        <div className="relative">
                            <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                            <input
                                type="email"
                                required
                                className="w-full rounded-2xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 p-4 pl-12 text-atlas dark:text-slate-100 outline-none focus:border-atlas dark:focus:border-atlas"
                                placeholder="you@company.com"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setEmailError('');
                                }}
                            />
                            {emailError && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{emailError}</p>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Password</label>
                        <div className="relative">
                            <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                            <input
                                type="password"
                                required
                                className="w-full rounded-2xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 p-4 pl-12 text-atlas dark:text-slate-100 outline-none focus:border-atlas dark:focus:border-atlas"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setPasswordError('');
                                }}
                            />
                            {passwordError && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{passwordError}</p>}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="group flex w-full items-center justify-center gap-3 rounded-2xl bg-atlas py-4 font-bold text-white transition-all hover:bg-slate-800 dark:hover:bg-slate-900 disabled:opacity-50"
                    >
                        {loading ? (
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        ) : (
                            <>
                                <span>Sign In</span>
                                <LogIn size={20} className="transition-transform group-hover:translate-x-1" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-10 text-center">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Don't have an account?{' '}
                        <Link href="/signup" className="font-bold text-atlas dark:text-slate-200 hover:underline">
                            Sign up
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
