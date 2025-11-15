
'use client';

import { ReactNode } from 'react';
import { AppHeader } from './app-header';
import { AppFooter } from './app-footer';
import { Toaster } from './ui/toaster';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

export function AppLayout({ children }: { children: ReactNode }) {
    const { language, isClient } = useTranslation();

    if (!isClient) {
        return (
            <html lang="ar" dir="rtl" suppressHydrationWarning>
                <body className={cn('min-h-screen bg-background font-body antialiased')}>
                    <div className="relative flex min-h-screen flex-col">
                        <AppHeader />
                        <main className="flex-1">{children}</main>
                        <AppFooter />
                        <Toaster />
                    </div>
                </body>
            </html>
        );
    }

  return (
      <html lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'} suppressHydrationWarning>
        <body className={cn('min-h-screen bg-background font-body antialiased')}>
            <div className="relative flex min-h-screen flex-col">
                <AppHeader />
                <main className="flex-1">{children}</main>
                <AppFooter />
                <Toaster />
            </div>
        </body>
      </html>
  );
}
