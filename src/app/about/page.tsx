
'use client';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/hooks/use-translation";

export default function AboutPage() {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-headline">{t('aboutUs')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>{t('aboutWelcome').replace('Classifiedly', t('appName'))}</p>
          <p>{t('aboutMission')}</p>
          <p>{t('aboutFounded').replace('Classifiedly', t('appName'))}</p>
        </CardContent>
      </Card>
    </div>
  );
}
