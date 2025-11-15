
'use client';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { MapPin, MessageSquare, Phone, Flag, UserCircle, Sparkles, Send } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useTranslation } from '@/hooks/use-translation';
import { AiAssistant } from '@/components/ai-assistant';
import { useState, use } from 'react';
import { useListing } from '@/lib/supabase-hooks';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


function PublicQuestions() {
    const { t } = useTranslation();
    const questions = [
        {
            id: 1,
            user: 'Ali',
            question: 'هل الجهاز يعمل على بطارية؟',
            answer: 'نعم، يعمل على بطارية وتدوم طويلاً.',
            avatar: 'https://github.com/ali.png',
        },
        {
            id: 2,
            user: 'Fatima',
            question: 'ما هي مدة الاستخدام؟',
            answer: null,
            avatar: 'https://github.com/fatima.png',
        },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold mb-4">{t('askSellerPublicly')}</h3>
                <form className="flex gap-2">
                    <Input placeholder={t('typeYourQuestionHere')} className="flex-1" />
                    <Button type="submit">
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </div>
            <div className="space-y-6">
                {questions.map((q) => (
                    <div key={q.id} className="flex gap-4">
                        <Avatar>
                            <AvatarImage src={q.avatar} alt={q.user} />
                            <AvatarFallback>{q.user.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <p className="font-semibold">{q.user}</p>
                            <p className="text-muted-foreground">{q.question}</p>
                            {q.answer && (
                                <div className="mt-2 flex gap-3 rounded-md bg-muted p-3">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={'/placeholder-user.jpg'} alt={'Seller'} />
                                        <AvatarFallback>S</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <p className="font-semibold">{t('seller')}</p>
                                        <p className="text-sm text-muted-foreground">{q.answer}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

function PrivateChat() {
    const { t } = useTranslation();
    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 p-4 space-y-4 overflow-y-auto bg-muted/50 rounded-md">
                 <div className="flex justify-end">
                    <p className="bg-primary text-primary-foreground p-3 rounded-lg max-w-[80%]">{t('isThisAvailable')}</p>
                </div>
                <div className="flex justify-start">
                    <p className="bg-background border p-3 rounded-lg max-w-[80%]">{t('yesItIs')}</p>
                </div>
            </div>
            <form className="mt-4 flex gap-2">
                 <Input placeholder={t('typeYourMessage')} className="flex-1" />
                 <Button type="submit">
                    <Send className="h-4 w-4" />
                </Button>
            </form>
        </div>
    );
}

export default function ItemPage({ params }: { params: { id: string } }) {
  const { t } = useTranslation();
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  
  // Unwrap params using `use` hook for compatibility with future Next.js versions
  const { id } = use(params);
  
  const { listing, loading: isLoading } = useListing(id);

  if (isLoading) {
    return (
        <div className="container mx-auto py-8 px-4 md:px-6">
            <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
                <div className="md:col-span-2 space-y-8">
                    <Skeleton className="aspect-video w-full rounded-lg" />
                    <div className="space-y-4">
                        <Skeleton className="h-8 w-1/4" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                </div>
                <div className="md:col-span-1 space-y-6">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-10 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            </div>
        </div>
    );
  }

  if (!listing) {
    notFound();
  }

  return (
    <div className="container mx-auto py-8 px-4 md:px-6">
      <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
        <div className="md:col-span-2">
          <Carousel className="w-full rounded-lg overflow-hidden">
            <CarouselContent>
              {listing.imageUrls.map((imgSrc, index) => (
                <CarouselItem key={index}>
                    <div className="aspect-video relative bg-muted">
                      <Image
                        src={imgSrc}
                        alt={`${listing.title} - image ${index + 1}`}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-4 rtl:right-4 rtl:left-auto"/>
            <CarouselNext className="right-4 rtl:left-4 rtl:right-auto"/>
          </Carousel>
          
          <Card className="mt-8">
            <CardHeader>
                <CardTitle>{t('description')}</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">{listing.description}</p>
            </CardContent>
          </Card>

           <Card className="mt-8">
            <CardHeader>
                <CardTitle>{t('questionsAndAnswers')}</CardTitle>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="public">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="public">{t('publicQuestions')}</TabsTrigger>
                        <TabsTrigger value="private">{t('privateChat')}</TabsTrigger>
                    </TabsList>
                    <TabsContent value="public" className="mt-6">
                       <PublicQuestions />
                    </TabsContent>
                    <TabsContent value="private" className="mt-6">
                        <PrivateChat />
                    </TabsContent>
                </Tabs>
            </CardContent>
           </Card>

        </div>

        <div className="md:col-span-1">
          <div className="sticky top-20 space-y-6">
            <div className="space-y-2">
                <Badge variant="secondary">{t(listing.category as any)}</Badge>
                <h1 className="text-3xl lg:text-4xl font-bold font-headline">{listing.title}</h1>
                <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{listing.location}</span>
                </div>
            </div>
            
            <p className="text-4xl font-bold text-primary">{listing.price} JOD</p>
            
             <Button size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" onClick={() => setIsAiAssistantOpen(true)}>
                <Sparkles className="mr-2 h-5 w-5"/>
                {t('askAi')}
            </Button>
            
            <Separator />
            
            <div className="space-y-4">
                <h3 className="font-semibold text-lg">{t('sellerInformation')}</h3>
                <div className="flex items-center gap-4">
                    <UserCircle className="h-12 w-12 text-muted-foreground"/>
                    <div>
                        <p className="font-bold">{t('sellerName')}</p>
                        <p className="text-sm text-muted-foreground">{t('sellerMemberSince')}</p>
                    </div>
                </div>
                 <div className="space-y-2">
                    <Button className="w-full" size="lg"><MessageSquare className="mr-2 h-5 w-5"/> {t('sendMessage')}</Button>
                    <Button className="w-full" variant="secondary" size="lg"><Phone className="mr-2 h-5 w-5"/> {t('showPhoneNumber')}</Button>
                 </div>
            </div>
            
            <Separator />
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" className="w-full text-muted-foreground hover:text-destructive">
                  <Flag className="mr-2 h-4 w-4"/> {t('reportListing')}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('reportListingConfirmTitle')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('reportListingConfirmDescription')}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
                  <AlertDialogAction className="bg-destructive hover:bg-destructive/90">{t('confirmReport')}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
      <AiAssistant
        open={isAiAssistantOpen}
        onOpenChange={setIsAiAssistantOpen}
        listingTitle={listing.title}
        listingDescription={listing.description}
      />
    </div>
  );
}
