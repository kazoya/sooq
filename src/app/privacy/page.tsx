
'use client';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/hooks/use-translation";
import React from "react";

export default function PrivacyPage() {
  const { t } = useTranslation();
  const [currentDate, setCurrentDate] = React.useState('');

  React.useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString());
  }, []);

  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-headline">{t('privacyPolicy')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <p>{t('privacyPolicyLastUpdated')} {currentDate}</p>
            <p>{t('privacyPolicyIntro').replace('Classifiedly', t('appName'))}</p>
            <h3 className="text-xl font-semibold pt-4">{t('infoCollection')}</h3>
            <p>{t('infoCollectionText')}</p>
            <h3 className="text-xl font-semibold pt-4">{t('infoSharing')}</h3>
            <p>{t('infoSharingText')}</p>
        </CardContent>
      </Card>
    </div>
  );
}
