
'use client';

import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, ArrowRight } from 'lucide-react';
import { categories } from '@/lib/data';
import { ListingCard } from '@/components/listing-card';
import { Card } from '@/components/ui/card';
import Image from 'next/image';
import { useTranslation } from '@/hooks/use-translation.tsx';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useEffect } from 'react';

function TrendingListings() {
  const [listings, setListings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await fetch('/api/listings');
        if (response.ok) {
          const data = await response.json();
          setListings(data.listings || []);
        }
      } catch (error) {
        console.error('Error fetching listings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchListings();
  }, []);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
           <div key={i} className="space-y-4">
              <Skeleton className="h-[225px] w-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
           </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {listings?.slice(0, 4).map((listing) => (
        <ListingCard 
          key={listing.id} 
          id={listing.custom_id || listing.id}
          title={listing.title}
          price={parseFloat(listing.price)}
          location={listing.location}
          image={listing.image_urls?.[0] || '/placeholder-image.jpg'}
        />
      ))}
    </div>
  );
}


export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative w-full py-24 md:py-32 lg:py-40 bg-muted">
        <Image
          src="https://picsum.photos/seed/45/1920/1080"
          alt="Marketplace background"
          fill
          sizes="100vw"
          className="object-cover z-0 opacity-20"
          data-ai-hint="amman jordan skyline"
          priority
        />
        <div className="container mx-auto px-4 md:px-6 z-10 relative">
          <div className="flex flex-col items-center space-y-4 text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter font-headline">
              {t('heroTitle')}
            </h1>
            <p className="max-w-[700px] text-muted-foreground md:text-xl">
              {t('heroSubtitle')}
            </p>
          </div>
          <div className="mx-auto mt-8 max-w-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-2 rounded-lg bg-background shadow-lg">
              <div className="relative">
                <Search className="absolute left-3 rtl:right-3 rtl:left-auto top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder={t('searchPlaceholder')}
                  className="pl-10 rtl:pr-10 rtl:pl-4 h-12 text-base"
                />
              </div>
              <Button size="lg" className="h-12 text-base bg-primary hover:bg-primary/90">
                {t('searchButton')}
              </Button>
            </div>
            <p className="text-center text-sm text-muted-foreground mt-2">
              {t('trendingSearches')}
            </p>
          </div>
        </div>
      </section>

      <section id="categories" className="py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold tracking-tighter font-headline">
              {t('browseByCategory')}
            </h2>
            <Button variant="ghost" asChild>
              <Link href="/browse">
                {t('seeAll')} <ArrowRight className="ml-2 rtl:mr-2 rtl:ml-0 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.slice(0, 12).map((category) => (
              <Link key={category.name} href={category.href}>
                <Card className="group flex flex-col items-center justify-center p-4 text-center h-full transition-all hover:bg-primary/5 hover:shadow-md">
                  <div className="relative h-12 w-12 mb-2">
                    <Image src={category.icon} alt={t(category.name as any)} fill sizes="48px" className="object-contain transition-transform group-hover:scale-110" />
                  </div>
                  <h3 className="font-semibold text-sm leading-tight">{t(category.name as any)}</h3>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="trending" className="py-12 md:py-20 bg-muted">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold tracking-tighter mb-8 font-headline">
            {t('trendingListings')}
          </h2>
          <TrendingListings />
        </div>
      </section>

      <section id="features" className="py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mx-auto grid max-w-5xl items-center gap-6 lg:grid-cols-2 lg:gap-12">
            <Image
              src="https://picsum.photos/seed/23/800/800"
              width="800"
              height="800"
              alt="Feature"
              className="mx-auto aspect-square overflow-hidden rounded-xl object-cover"
              data-ai-hint="local market"
            />
            <div className="flex flex-col justify-center space-y-4">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm font-semibold text-accent-foreground" style={{backgroundColor: 'hsl(var(--accent))'}}>
                  {t('trustAndSafety')}
                </div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                  {t('communityTrustTitle')}
                </h2>
                <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  {t('communityTrustSubtitle')}
                </p>
              </div>
              <ul className="grid gap-2 py-4">
                <li className="flex items-center gap-2">✓ {t('feature1')}</li>
                <li className="flex items-center gap-2">✓ {t('feature2')}</li>
                <li className="flex items-center gap-2">✓ {t('feature3')}</li>
                <li className="flex items-center gap-2">✓ {t('feature4')}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

