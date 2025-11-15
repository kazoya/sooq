'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, ArrowLeft } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { useUser } from '@/firebase';

interface PrivateChatProps {
  listingId: string;
  sellerId: string;
  listingTitle: string;
  onBack: () => void;
}

interface Message {
  id: string;
  content: string;
  sender_id: string;
  created_at: string;
  is_read: boolean;
}

export function PrivateChat({ listingId, sellerId, listingTitle, onBack }: PrivateChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const { t } = useTranslation();
  const { user } = useUser();

  useEffect(() => {
    const loadConversation = async () => {
      try {
        // Create or get conversation
        const convResponse = await fetch('/api/chat/conversations-fixed', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            listing_id: listingId,
            buyer_id: user?.uid,
            seller_id: sellerId
          })
        });

        if (convResponse.ok) {
          const { conversation } = await convResponse.json();
          setConversationId(conversation.id);
          
          // Load messages
          console.log('📨 Loading messages for conversation:', conversation.id);
          const messagesResponse = await fetch(`/api/chat/messages-fixed?conversation_id=${conversation.id}`);
          if (messagesResponse.ok) {
            const { messages } = await messagesResponse.json();
            console.log('📨 Loaded messages:', messages);
            console.log('📨 Messages length:', messages?.length);
            setMessages(messages || []);
          } else {
            console.error('❌ Failed to load messages:', messagesResponse.status);
            const errorText = await messagesResponse.text();
            console.error('❌ Error response:', errorText);
          }
        }
      } catch (error) {
        console.error('Error loading conversation:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.uid) {
      loadConversation();
    }
  }, [listingId, sellerId, user?.uid]);

  // Auto-refresh messages every 2 seconds
  useEffect(() => {
    if (!conversationId) return;

    const interval = setInterval(async () => {
      try {
        console.log('🔄 Auto-refreshing messages for conversation:', conversationId);
        const messagesResponse = await fetch(`/api/chat/messages-fixed?conversation_id=${conversationId}`);
        if (messagesResponse.ok) {
          const { messages } = await messagesResponse.json();
          console.log('🔄 Auto-refresh loaded messages:', messages?.length);
          setMessages(messages || []);
        } else {
          console.error('❌ Auto-refresh failed:', messagesResponse.status);
        }
      } catch (error) {
        console.error('Error refreshing messages:', error);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [conversationId]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user) return;

    try {
      // First get the conversation
      const convResponse = await fetch('/api/chat/conversations-fixed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listing_id: listingId,
          buyer_id: user.uid,
          seller_id: sellerId
        })
      });

      if (convResponse.ok) {
        const { conversation } = await convResponse.json();
        
        // Send message
        console.log('📤 Sending message:', { conversation_id: conversation.id, sender_id: user.uid, message: newMessage.trim() });
        const messageResponse = await fetch('/api/chat/messages-fixed', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversation_id: conversation.id,
            sender_id: user.uid,
            message: newMessage.trim()
          })
        });

        if (messageResponse.ok) {
          const { message } = await messageResponse.json();
          console.log('✅ Message sent successfully:', message);
          setMessages(prev => [...prev, message]);
          setNewMessage('');
          
          // Reload messages to ensure consistency
          console.log('🔄 Reloading messages...');
          const messagesResponse = await fetch(`/api/chat/messages-fixed?conversation_id=${conversation.id}`);
          if (messagesResponse.ok) {
            const { messages } = await messagesResponse.json();
            console.log('🔄 Reloaded messages:', messages);
            setMessages(messages || []);
          } else {
            console.error('❌ Failed to reload messages:', messagesResponse.status);
          }
        } else {
          console.error('❌ Failed to send message:', messageResponse.status);
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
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
          <CardTitle className="text-lg">{t('privateChat')}</CardTitle>
          <p className="text-sm text-muted-foreground">{listingTitle}</p>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {console.log('🔍 Debug - Messages array:', messages)}
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <p>{t('noMessagesYet')}</p>
              <p className="text-sm">{t('startConversation')}</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender_id === user?.uid ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start space-x-2 max-w-xs ${
                  message.sender_id === user?.uid ? 'flex-row-reverse space-x-reverse' : ''
                }`}>
                  <Avatar className="w-8 h-8">
                    <AvatarImage src="" alt="" />
                    <AvatarFallback>
                      {message.sender_id === user?.uid ? user.displayName?.charAt(0) : 'S'}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`px-3 py-2 rounded-lg ${
                    message.sender_id === user?.uid 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-muted'
                  }`}>
                    <p className="text-sm">{message.message}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {new Date(message.created_at).toLocaleTimeString()}
                    </p>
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
            placeholder={t('typeYourMessage')}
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
