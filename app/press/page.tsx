
'use client';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/hooks/use-translation";

export default function PressPage() {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-headline">{t('press')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <p>{t('pressInquiries')}</p>
            <p>{t('pressEmail')}<a href="mailto:press@classifiedly.com" className="text-primary hover:underline">press@classifiedly.com</a></p>
        </CardContent>
      </Card>
    </div>
  );
}
