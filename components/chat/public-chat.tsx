'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, ArrowLeft, Globe } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { useUser } from '@/firebase';

interface PublicChatProps {
  listingId: string;
  listingTitle: string;
  onBack: () => void;
}

interface PublicMessage {
  id: string;
  content: string;
  sender_id: string;
  sender_name: string;
  created_at: string;
  is_question: boolean;
}

export function PublicChat({ listingId, listingTitle, onBack }: PublicChatProps) {
  const [messages, setMessages] = useState<PublicMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useTranslation();
  const { user } = useUser();

  useEffect(() => {
    const loadMessages = async () => {
      try {
        const response = await fetch(`/api/chat/public-messages?listing_id=${listingId}`);
        if (response.ok) {
          const { messages } = await response.json();
          setMessages(messages || []);
        }
      } catch (error) {
        console.error('Error loading public messages:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMessages();
  }, [listingId]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user) return;

    try {
      const response = await fetch('/api/chat/public-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listing_id: listingId,
          sender_id: user.uid,
          sender_name: user.displayName || user.email || 'Anonymous',
          content: newMessage.trim(),
          is_question: newMessage.includes('؟') || newMessage.includes('?')
        })
      });

      if (response.ok) {
        const { message } = await response.json();
        setMessages(prev => [...prev, message]);
        setNewMessage('');
      }
    } catch (error) {
      console.error('Error sending public message:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-96">
      <CardHeader className="flex flex-row items-center space-y-0 pb-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="ml-2">
          <CardTitle className="text-lg flex items-center">
            <Globe className="w-4 h-4 mr-2" />
            {t('publicChat')}
          </CardTitle>
          <p className="text-sm text-muted-foreground">{listingTitle}</p>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <p>{t('noPublicMessagesYet')}</p>
              <p className="text-sm">{t('startPublicDiscussion')}</p>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="space-y-2">
                <div className="flex items-start space-x-2">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src="" alt="" />
                    <AvatarFallback>
                      {message.sender_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-semibold text-sm">{message.sender_name}</span>
                      {message.is_question && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {t('question')}
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {new Date(message.created_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-muted p-3 rounded-lg">
                      <p className="text-sm">{message.content}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        
        <div className="flex space-x-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={t('askQuestionOrComment')}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          />
          <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </div>
  );
}
