
'use client';
import Link from 'next/link';
import { categories } from '@/lib/data';
import { Card } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import Image from 'next/image';

export default function BrowsePage() {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tighter font-headline">{t('browseAllCategories')}</h1>
        <p className="text-muted-foreground mt-2">{t('browseAllCategoriesSubtitle')}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {categories.map((category) => (
          <Link key={category.name} href={category.href}>
            <Card className="group flex flex-col justify-between p-6 h-full transition-all hover:bg-primary/5 hover:shadow-md">
              <div>
                <div className="relative h-10 w-10 mb-3">
                  <Image 
                    src={category.icon} 
                    alt={t(category.name as any)} 
                    fill
                    sizes="40px"
                    className="object-contain transition-transform group-hover:scale-110"
                  />
                </div>
                <h3 className="font-semibold text-xl">{t(category.name as any)}</h3>
                <p className="text-sm text-muted-foreground">{category.count} {t('ads')}</p>
              </div>
              <div className="flex items-center justify-end text-sm text-primary font-semibold mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <span>{t('view')}</span>
                <ArrowRight className="ml-1 rtl:mr-1 rtl:ml-0 h-4 w-4" />
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
