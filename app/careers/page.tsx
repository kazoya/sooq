
'use client';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation";

export default function CareersPage() {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-headline">{t('careers')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>{t('careersJoin')}</p>
          <p>{t('careersLookingFor')}</p>
          <div>
            <h3 className="text-xl font-semibold mb-2">{t('openPositions')}</h3>
            <p className="text-muted-foreground">{t('noOpenPositions')}</p>
          </div>
          <Button>{t('contactHR')}</Button>
        </CardContent>
      </Card>
    </div>
  );
}
