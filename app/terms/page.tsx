
'use client';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/hooks/use-translation";
import React from "react";

export default function TermsPage() {
  const { t } = useTranslation();
  const [currentDate, setCurrentDate] = React.useState('');

  React.useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString());
  }, []);
  
  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-headline">{t('termsOfService')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>{t('termsLastUpdated')} {currentDate}</p>
          <p>{t('termsIntro').replace('Classifiedly', t('appName'))}</p>
          <p>{t('termsAcceptance')}</p>
          <p>{t('termsAgreement')}</p>
          <h3 className="text-xl font-semibold pt-4">{t('accounts')}</h3>
          <p>{t('accountsText')}</p>
        </CardContent>
      </Card>
    </div>
  );
}
