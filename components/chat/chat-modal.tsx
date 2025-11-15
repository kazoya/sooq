'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { MessageCircle, Lock, Globe } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { useUser } from '@/firebase';
import { PrivateChat } from './private-chat';
import { PublicChat } from './public-chat';

interface ChatModalProps {
  listingId: string;
  sellerId: string;
  listingTitle: string;
}

export function ChatModal({ listingId, sellerId, listingTitle }: ChatModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [chatType, setChatType] = useState<'private' | 'public' | null>(null);
  const { t } = useTranslation();
  const { user } = useUser();

  const handlePrivateChat = () => {
    setChatType('private');
  };

  const handlePublicChat = () => {
    setChatType('public');
  };

  const handleBack = () => {
    setChatType(null);
  };

  if (!user) {
    return (
      <Button className="w-full" disabled>
        <MessageCircle className="w-4 h-4 mr-2" />
        {t('loginToChat')}
      </Button>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full">
          <MessageCircle className="w-4 h-4 mr-2" />
          {t('chatWithSeller')}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        {chatType === null ? (
          <>
            <DialogHeader>
              <DialogTitle>{t('chooseChatType')}</DialogTitle>
              <DialogDescription>{t('chatTypeDescription')}</DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              
              <div className="space-y-3">
                <Button 
                  onClick={handlePrivateChat}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <Lock className="w-4 h-4 mr-2" />
                  <div className="text-left">
                    <div className="font-semibold">{t('privateChat')}</div>
                    <div className="text-sm text-muted-foreground">
                      {t('privateChatDescription')}
                    </div>
                  </div>
                </Button>
                
                <Button 
                  onClick={handlePublicChat}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <Globe className="w-4 h-4 mr-2" />
                  <div className="text-left">
                    <div className="font-semibold">{t('publicChat')}</div>
                    <div className="text-sm text-muted-foreground">
                      {t('publicChatDescription')}
                    </div>
                  </div>
                </Button>
              </div>
            </div>
          </>
        ) : chatType === 'private' ? (
          <PrivateChat
            listingId={listingId}
            sellerId={sellerId}
            listingTitle={listingTitle}
            onBack={handleBack}
          />
        ) : (
          <PublicChat
            listingId={listingId}
            listingTitle={listingTitle}
            onBack={handleBack}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
