"use client";

import { useEffect, useState } from 'react';
import { Check, Zap, Shield, Crown, Loader2, ArrowRight, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface Plan {
  name: string;
  price: number;
}

export default function BillingPage() {
  const { token } = useAuth();
  const { addToast } = useToast();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState<string | null>(null);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await fetch('/api/business/plans');
      if (res.ok) {
        const data = await res.json();
        setPlans(data.tiers);
        addToast('Plans loaded successfully', 'success', 2000);
      } else {
        addToast('Failed to load plans', 'error');
      }
    } catch (error) {
      addToast('Error loading plans', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async (planName: string) => {
    if (!token) {
      addToast('Please sign in to continue', 'info');
      return;
    }
    setCheckingOut(planName);
    try {
      const res = await fetch(`/api/business/billing/checkout?plan=${planName}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.checkout_url) {
        addToast('Redirecting to checkout...', 'success', 2000);
        window.location.href = data.checkout_url;
      } else {
        addToast(data.detail || 'Checkout failed. Ensure Stripe is configured.', 'error');
      }
    } catch (error) {
      addToast('Connection error. Please try again.', 'error');
    } finally {
      setCheckingOut(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="space-y-4 text-center">
          <Loader2 className="h-10 w-10 animate-spin text-atlas mx-auto" />
          <p className="text-slate-500 dark:text-slate-400">Loading plans...</p>
        </div>
      </div>
    );
  }

  const FEATURES = [
    "High-fidelity Darija localization",
    "Marketing copy engine accessibility",
    "Autonomous agent monitoring",
    "Usage analytics & reporting",
    "API access with custom rates"
  ];

  return (
    <div className="space-y-12 pb-20">
      <header className="text-center space-y-4 max-w-3xl mx-auto">
        <h1 className="text-5xl font-black tracking-tight text-atlas dark:text-slate-100">Ready to Scale?</h1>
        <p className="text-xl text-slate-500 dark:text-slate-400">
          Choose a plan that fits your business needs. All plans include our core autonomous Darija engine.
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-3">
        {plans.map((plan, i) => {
          const isPro = plan.name === 'Pro';
          const isBusiness = plan.name === 'Business';

          return (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`
                card-blur relative flex flex-col rounded-[40px] p-10 shadow-sm border-2 transition-all hover:shadow-xl dark:border-slate-700
                ${isPro ? 'border-atlas dark:bg-slate-800/50 scale-105 z-10' : isPro ? 'border-transparent dark:bg-slate-800' : 'border-transparent dark:bg-slate-800/50'}
              `}
            >
              {isPro && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-atlas px-4 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                  Most Popular
                </div>
              )}

              <div className="mb-8">
                <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${isPro ? 'bg-atlas text-white' : isBusiness ? 'bg-saffron text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>
                  {isBusiness ? <Crown size={30} /> : isPro ? <Zap size={30} /> : <Shield size={30} />}
                </div>
                <h3 className="text-2xl font-black text-atlas dark:text-slate-100">{plan.name}</h3>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-4xl font-black text-atlas dark:text-slate-100">${plan.price}</span>
                  <span className="text-sm font-bold text-slate-400 dark:text-slate-500">/mo</span>
                </div>
              </div>

              <ul className="mb-10 flex-1 space-y-4">
                {FEATURES.map((feat, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-400">
                    <div className="rounded-full bg-cedar/10 dark:bg-cedar/20 p-1 text-cedar dark:text-cedar-light">
                      <Check size={12} strokeWidth={4} />
                    </div>
                    {feat}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleCheckout(plan.name)}
                disabled={checkingOut !== null}
                className={`
                  w-full rounded-2xl py-4 font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50
                  ${isPro ? 'bg-atlas text-white hover:bg-slate-800 dark:hover:bg-slate-700' : 'bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-atlas dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-600'}
                `}
              >
                {checkingOut === plan.name ? (
                  <Loader2 className="animate-spin h-5 w-5" />
                ) : (
                  <>
                    <span>{plan.price === 0 ? 'Current Plan' : 'Select Plan'}</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </motion.div>
          );
        })}
      </div>

      <div className="card-blur rounded-[40px] p-12 text-center border-cedar/20 dark:border-cedar/10 border-2 dark:bg-slate-800">
        <h2 className="text-3xl font-black text-atlas dark:text-slate-100 mb-4">Need a custom solution?</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-xl mx-auto">
          Contact us for enterprise-grade deployments, private cloud hosting, and custom fine-tuning on your own proprietary datasets.
        </p>
        <button className="px-10 py-4 rounded-2xl bg-cedar dark:bg-cedar-dark text-white font-bold hover:bg-slate-700 dark:hover:opacity-90 transition-colors">
          Talk to Sales
        </button>
      </div>
    </div>
  );
}
