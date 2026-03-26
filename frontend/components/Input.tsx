import { InputHTMLAttributes } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    success?: boolean;
    hint?: string;
}

export function Input({
    label,
    error,
    success,
    hint,
    className,
    ...props
}: InputProps) {
    const borderColor = error ? 'border-red-300 dark:border-red-700' : success ? 'border-green-300 dark:border-green-700' : 'border-slate-200 dark:border-slate-700';

    return (
        <div className="space-y-2">
            {label && (
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                    {label}
                    {props.required && <span className="text-red-600">*</span>}
                </label>
            )}
            <div className="relative">
                <input
                    className={`w-full px-4 py-3 border rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-atlas dark:focus:ring-blue-500 transition-all ${borderColor} ${className}`}
                    {...props}
                />
                {error && <AlertCircle size={18} className="absolute right-3 top-3 text-red-600" />}
                {success && <CheckCircle size={18} className="absolute right-3 top-3 text-green-600" />}
            </div>
            {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
            {hint && <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
        </div>
    );
}

export function Textarea({
    label,
    error,
    hint,
    className,
    ...props
}: InputProps) {
    const borderColor = error ? 'border-red-300 dark:border-red-700' : 'border-slate-200 dark:border-slate-700';

    return (
        <div className="space-y-2">
            {label && (
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                    {label}
                    {props.required && <span className="text-red-600">*</span>}
                </label>
            )}
            <textarea
                className={`w-full px-4 py-3 border rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-atlas dark:focus:ring-blue-500 transition-all resize-none ${borderColor} ${className}`}
                {...(props as any)}
            />
            {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
            {hint && <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
        </div>
    );
}
