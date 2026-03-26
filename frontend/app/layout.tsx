import './globals.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Sidebar from '@/components/sidebar';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { ThemeProvider } from '@/context/ThemeContext';

export const metadata: Metadata = {
    title: 'Darija AI | Moroccan Localization Engine',
    description: 'Autonomous Moroccan localization platform for modern businesses.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className="flex h-screen overflow-hidden bg-white dark:bg-black font-sans antialiased transition-colors">
                <ThemeProvider>
                    <ToastProvider>
                        <AuthProvider>
                            <Sidebar />
                            <main className="relative flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8 md:px-12 md:py-10 md:ml-[var(--sidebar-w)]">
                                <div className="mx-auto max-w-6xl">
                                    {children}
                                </div>
                            </main>
                        </AuthProvider>
                    </ToastProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
