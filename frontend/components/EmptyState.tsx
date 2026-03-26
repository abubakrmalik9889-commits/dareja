import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: {
        label: string;
        onClick: () => void;
    };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="card-blur rounded-[32px] p-12 text-center shadow-sm">
            <Icon size={48} className="mx-auto mb-4 text-slate-300 dark:text-slate-600" />
            <h3 className="text-xl font-bold text-atlas dark:text-slate-100 mb-2">{title}</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6">{description}</p>
            {action && (
                <button
                    onClick={action.onClick}
                    className="inline-block bg-atlas text-white rounded-xl px-6 py-3 font-bold hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
                >
                    {action.label}
                </button>
            )}
        </div>
    );
}
