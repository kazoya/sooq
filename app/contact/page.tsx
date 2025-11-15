
'use client';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/hooks/use-translation";

export default function ContactPage() {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto max-w-2xl py-12 px-4 md:px-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-headline">{t('contactUs')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
            <p>{t('contactIntro')}</p>
            <form className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="name">{t('name')}</Label>
                    <Input id="name" placeholder={t('namePlaceholder')} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="email">{t('email')}</Label>
                    <Input id="email" type="email" placeholder={t('emailPlaceholder')} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="message">{t('message')}</Label>
                    <Textarea id="message" placeholder={t('messagePlaceholder')}/>
                </div>
                <Button type="submit" className="w-full">{t('sendMessage')}</Button>
            </form>
        </CardContent>
      </Card>
    </div>
  );
}
