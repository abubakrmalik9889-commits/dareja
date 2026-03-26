"use client";

import { useEffect, useState } from 'react';
import { Webhook, Plus, Trash2, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { SkeletonCard } from '@/components/Skeletons';
import { EmptyState } from '@/components/EmptyState';
import { validateUrl } from '@/lib/validation';

interface WebhookItem {
    id: number;
    url: string;
    event_types: string;
    is_active: boolean;
    created_at: string;
}

export default function WebhooksPage() {
    const { token } = useAuth();
    const { addToast } = useToast();
    const [webhooks, setWebhooks] = useState<WebhookItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [formUrl, setFormUrl] = useState('');
    const [urlError, setUrlError] = useState('');
    const [formEventTypes, setFormEventTypes] = useState(['request_completed']);

    useEffect(() => {
        if (token) fetchWebhooks();
    }, [token]);

    const fetchWebhooks = async () => {
        try {
            const res = await fetch('/api/webhooks', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setWebhooks(await res.json());
                addToast('Webhooks loaded', 'success', 2000);
            } else if (res.status === 403) {
                addToast('Webhooks not available on your plan. Upgrade to Pro or higher.', 'info');
            } else {
                addToast('Failed to load webhooks', 'error');
            }
        } catch (error) {
            addToast('Error loading webhooks', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        // Validate URL
        const validation = validateUrl(formUrl);
        if (validation !== null) {
            setUrlError(validation.message);
            addToast(validation.message, 'error');
            return;
        }
        setUrlError('');

        if (formEventTypes.length === 0) {
            addToast('Please select at least one event type', 'error');
            return;
        }

        setCreating(true);
        try {
            const res = await fetch('/api/webhooks', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    url: formUrl,
                    event_types: formEventTypes
                })
            });

            if (res.ok) {
                setFormUrl('');
                setFormEventTypes(['request_completed']);
                setUrlError('');
                addToast('Webhook created successfully', 'success');
                await fetchWebhooks();
            } else {
                const err = await res.json();
                addToast(err.detail || 'Failed to create webhook', 'error');
            }
        } catch (error) {
            addToast('Error creating webhook', 'error');
        } finally {
            setCreating(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Delete this webhook? This action cannot be undone.')) return;

        try {
            const res = await fetch(`/api/webhooks/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                addToast('Webhook deleted successfully', 'success');
                await fetchWebhooks();
            } else {
                addToast('Failed to delete webhook', 'error');
            }
        } catch (error) {
            addToast('Error deleting webhook', 'error');
        }
    };

    if (loading) {
        return (
            <div className="space-y-10 pb-20">
                <header className="space-y-4">
                    <div className="flex items-center gap-2 text-atlas font-semibold uppercase tracking-wider text-xs">
                        <Webhook size={14} />
                        <span>Webhooks</span>
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-atlas dark:text-slate-100">Event Notifications</h1>
                    <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-lg">
                        Receive real-time HTTP callbacks when requests complete or events occur.
                    </p>
                </header>
                <div className="grid gap-6 md:grid-cols-1">
                    {[...Array(2)].map((_, i) => (
                        <SkeletonCard key={i} />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10 pb-20">
            <header className="space-y-4">
                <div className="flex items-center gap-2 text-atlas font-semibold uppercase tracking-wider text-xs">
                    <Webhook size={14} />
                    <span>Webhooks</span>
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight text-atlas dark:text-slate-100">Event Notifications</h1>
                <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-lg">
                    Receive real-time HTTP callbacks when requests complete or events occur.
                </p>
            </header>

            {/* Create Webhook Form */}
            <div className="card-blur rounded-[32px] p-8 shadow-sm dark:bg-slate-800 dark:border dark:border-slate-700 space-y-6">
                <h2 className="text-2xl font-bold text-atlas dark:text-slate-100">Add New Webhook</h2>

                <Input
                    label="Webhook URL"
                    type="url"
                    value={formUrl}
                    onChange={(e) => {
                        setFormUrl(e.target.value);
                        setUrlError('');
                    }}
                    placeholder="https://your-api.com/webhooks/darija"
                    error={urlError}
                    hint="Must be HTTPS. We'll POST JSON events here."
                    required
                />

                <div>
                    <label className="block text-sm font-bold text-atlas dark:text-slate-100 mb-3">
                        Event Types
                    </label>
                    <div className="space-y-2">
                        {['request_completed', 'batch_completed', 'model_trained'].map((event) => (
                            <label key={event} className="flex items-center gap-2 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    checked={formEventTypes.includes(event)}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            setFormEventTypes([...formEventTypes, event]);
                                        } else {
                                            setFormEventTypes(formEventTypes.filter(t => t !== event));
                                        }
                                    }}
                                    className="w-4 h-4 text-atlas rounded accent-atlas dark:accent-atlas"
                                />
                                <span className="text-sm text-slate-700 dark:text-slate-300 capitalize group-hover:text-atlas dark:group-hover:text-slate-100 transition-colors">
                                    {event.replace(/_/g, ' ')}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>

                <Button
                    onClick={handleCreate}
                    disabled={creating}
                    isLoading={creating}
                    icon={creating ? undefined : <Plus size={18} />}
                    className="w-full"
                >
                    {creating ? 'Creating...' : 'Create Webhook'}
                </Button>
            </div>

            {/* Webhooks List */}
            <div className="space-y-4">
                <h2 className="text-2xl font-bold text-atlas dark:text-slate-100">Active Webhooks</h2>

                {webhooks.length === 0 ? (
                    <EmptyState
                        icon={Webhook}
                        title="No Webhooks Yet"
                        description="Create a webhook to start receiving real-time HTTP callbacks when events occur."
                    />
                ) : (
                    webhooks.map((webhook) => (
                        <div key={webhook.id} className="card-blur rounded-[24px] p-6 shadow-sm border border-slate-100 dark:bg-slate-800 dark:border-slate-700">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-2">
                                        <CheckCircle size={16} className="text-cedar flex-shrink-0" />
                                        <span className="inline-block px-3 py-1 bg-cedar/10 text-cedar rounded-full text-xs font-bold">
                                            {webhook.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                    <p className="font-mono text-sm text-slate-800 dark:text-slate-100 break-all mb-2">{webhook.url}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {webhook.event_types.split(',').map((event) => (
                                            <span key={event} className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded capitalize">
                                                {event.trim().replace(/_/g, ' ')}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(webhook.id)}
                                    className="p-2 text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors flex-shrink-0"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Info Section */}
            <div className="card-blur rounded-[32px] p-8 shadow-sm bg-slate-50 dark:bg-slate-800 dark:border dark:border-slate-700">
                <h3 className="font-bold text-atlas dark:text-slate-100 mb-4 text-lg">Webhook Events</h3>
                <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                    <li className="flex gap-2">
                        <span className="font-bold text-atlas dark:text-slate-100 min-w-fit">request_completed:</span>
                        <span>Sent when a localization request finishes processing</span>
                    </li>
                    <li className="flex gap-2">
                        <span className="font-bold text-atlas dark:text-slate-100 min-w-fit">batch_completed:</span>
                        <span>Sent when a batch localization job finishes</span>
                    </li>
                    <li className="flex gap-2">
                        <span className="font-bold text-atlas dark:text-slate-100 min-w-fit">model_trained:</span>
                        <span>Sent when your custom model finishes training</span>
                    </li>
                </ul>

                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-mono bg-white dark:bg-slate-900 p-3 rounded-lg">
                        {'{'}<br />
                        &nbsp;&nbsp;"event": "request_completed",<br />
                        &nbsp;&nbsp;"timestamp": "2025-03-26T10:30:45Z",<br />
                        &nbsp;&nbsp;"data": {"{"}<br />
                        &nbsp;&nbsp;&nbsp;&nbsp;"request_id": "req_abc123",<br />
                        &nbsp;&nbsp;&nbsp;&nbsp;"status": "success"<br />
                        &nbsp;&nbsp;{"}"}<br />
                        {'}'}
                    </p>
                </div>
            </div>
        </div>
    );
}
