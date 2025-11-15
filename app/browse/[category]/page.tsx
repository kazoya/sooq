
'use client';
import { categories } from '@/lib/data';
import { ListingCard } from '@/components/listing-card';
import { notFound } from 'next/navigation';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Filter } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Listing } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { use } from 'react';

function CategoryListings({ categoryName }: { categoryName: string }) {
    const { t } = useTranslation();
    const firestore = useFirestore();
    const listingsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'listings'), where('category', '==', categoryName));
    }, [firestore, categoryName]);

    const { data: listings, isLoading } = useCollection<Listing>(listingsQuery);

    if (isLoading) {
        return (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                   <div key={i} className="space-y-4">
                      <Skeleton className="h-[225px] w-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                   </div>
                ))}
            </div>
        );
    }
    
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings && listings.length > 0 ? (
              listings.map((listing) => (
                <ListingCard key={listing.id} {...listing} image={listing.imageUrls[0]} />
              ))
            ) : (
              <p className="col-span-full text-center text-muted-foreground py-16">{t('noListingsFound')}</p>
            )}
        </div>
    );
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  const { t } = useTranslation();
  const { category: categoryParam } = use(params);
  const decodedCategoryName = decodeURIComponent(categoryParam);
  const category = categories.find(c => c.name.toLowerCase().replace(/ & /g, '-').replace(/'/g, '').replace(/ /g, '-') === decodedCategoryName);

  if (!category) {
    notFound();
  }

  return (
    <div className="container mx-auto py-8 px-4 md:px-6">
      <h1 className="text-4xl font-bold tracking-tighter mb-2 font-headline">{t(category.name as any)}</h1>
      <p className="text-muted-foreground mb-8">
        {t('browseListingsIn').replace('{category}', t(category.name as any))}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <aside className="md:col-span-1">
          <div className="sticky top-20">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Filter className="h-5 w-5" />
              {t('filters')}
            </h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="font-semibold">{t('priceRange')}</Label>
                <Slider defaultValue={[25, 75]} />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>0 JOD</span>
                  <span>10,000+ JOD</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="font-semibold">{t('condition')}</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="cond-new" />
                    <Label htmlFor="cond-new">{t('new')}</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="cond-used" />
                    <Label htmlFor="cond-used">{t('used')}</Label>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location-filter" className="font-semibold">{t('location')}</Label>
                <Input id="location-filter" placeholder={t('locationPlaceholder')} />
              </div>
              <Button className="w-full">{t('applyFilters')}</Button>
            </div>
          </div>
        </aside>

        <main className="md:col-span-3">
          <CategoryListings categoryName={category.name} />
        </main>
      </div>
    </div>
  );
}
