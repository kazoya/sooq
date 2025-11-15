'use client';

import Link from 'next/link';
import { Mountain } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';

export function AppFooter() {
  const { t } = useTranslation();

  return (
    <footer className="border-t bg-card">
      <div className="container mx-auto py-12 px-4 md:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="space-y-4 col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center space-x-2 rtl:space-x-reverse">
              <Mountain className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg font-headline">{t('appName')}</span>
            </Link>
            <p className="text-muted-foreground text-sm">
              {t('heroSubtitle')}
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">{t('company')}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="text-muted-foreground hover:text-foreground">{t('aboutUs')}</Link></li>
              <li><Link href="/careers" className="text-muted-foreground hover:text-foreground">{t('careers')}</Link></li>
              <li><Link href="/press" className="text-muted-foreground hover:text-foreground">{t('press')}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">{t('support')}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/contact" className="text-muted-foreground hover:text-foreground">{t('contactUs')}</Link></li>
              <li><Link href="/faq" className="text-muted-foreground hover:text-foreground">{t('faq')}</Link></li>
              <li><Link href="/terms" className="text-muted-foreground hover:text-foreground">{t('termsOfService')}</Link></li>
              <li><Link href="/privacy" className="text-muted-foreground hover:text-foreground">{t('privacyPolicy')}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">{t('followUs')}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="#" className="text-muted-foreground hover:text-foreground">Facebook</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-foreground">Twitter</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-foreground">Instagram</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {t('appName')}. {t('allRightsReserved')}</p>
        </div>
      </div>
    </footer>
  );
}
