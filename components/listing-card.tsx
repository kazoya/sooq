
'use client';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

interface ListingCardProps {
  id: string;
  title: string;
  price: number;
  location: string;
  image: string;
}

export function ListingCard({ id, title, price, location, image }: ListingCardProps) {
  return (
    <Link href={`/item/${id}`} className="group">
      <Card className="overflow-hidden transition-all duration-200 hover:shadow-lg">
        <CardContent className="p-0">
          <div className="aspect-video relative">
            <Image
              src={image}
              width={600}
              height={400}
              alt={title}
              className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="p-4 space-y-2">
            <h3 className="text-lg font-bold leading-tight truncate">{title}</h3>
            <div className="flex items-center justify-between">
              <p className="text-xl font-headline font-bold text-primary">{price} JOD</p>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{location}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
