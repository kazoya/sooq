
import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/hooks/use-translation';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { ReactNode } from 'react';
import { AppLayout } from '@/components/app-layout';
import { cn } from '@/lib/utils';


export const metadata: Metadata = {
  title: 'مقاصة جو',
  description: 'A modern classifieds marketplace platform.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <LanguageProvider>
        <FirebaseClientProvider>
            <AppLayout>{children}</AppLayout>
        </FirebaseClientProvider>
    </LanguageProvider>
  );
}
