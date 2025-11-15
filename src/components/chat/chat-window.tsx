'use client'

import { useEffect, useRef } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { MessageCircle, Phone, Mail, MapPin, Calendar } from 'lucide-react'
import { ChatMessage } from './chat-message'
import { ChatInput } from './chat-input'
import { useMessages, useSendMessage, useMarkAsRead, type Conversation, type Message } from '@/lib/chat-hooks'
import { useSupabase } from '@/lib/supabase-provider'
import { formatDistanceToNow } from 'date-fns'

interface ChatWindowProps {
  conversation: Conversation
  onClose?: () => void
}

export function ChatWindow({ conversation, onClose }: ChatWindowProps) {
  const { user } = useSupabase()
  const { messages, loading: messagesLoading } = useMessages(conversation.id)
  const { sendMessage, loading: sendingMessage } = useSendMessage()
  const { markAsRead } = useMarkAsRead()
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  console.log('💬 ChatWindow: Component rendered with conversation:', {
    id: conversation.id,
    listingTitle: conversation.listing?.title,
    buyerId: conversation.buyer_id,
    sellerId: conversation.seller_id
  })

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    console.log('💬 ChatWindow: Auto-scroll effect triggered, messages count:', messages.length)
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]')
      if (scrollElement) {
        console.log('💬 ChatWindow: Scrolling to bottom')
        scrollElement.scrollTop = scrollElement.scrollHeight
      } else {
        console.log('💬 ChatWindow: Scroll element not found')
      }
    }
  }, [messages])

  // Mark messages as read when conversation is opened
  useEffect(() => {
    console.log('💬 ChatWindow: Mark as read effect triggered', {
      conversationId: conversation.id,
      userId: user?.id
    })
    if (conversation.id && user) {
      console.log('💬 ChatWindow: Marking messages as read')
      markAsRead(conversation.id)
    }
  }, [conversation.id, user, markAsRead])

  const handleSendMessage = async (content: string, messageType: 'text' | 'image' = 'text', imageUrl?: string, imagePath?: string) => {
    console.log('💬 ChatWindow: handleSendMessage called with:', {
      content: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
      messageType,
      imageUrl,
      imagePath,
      conversationId: conversation.id
    })
    
    try {
      console.log('💬 ChatWindow: Calling sendMessage')
      await sendMessage(conversation.id, content, messageType, imageUrl, imagePath)
      console.log('💬 ChatWindow: Message sent successfully')
    } catch (error) {
      console.error('💬 ChatWindow: Failed to send message:', error)
    }
  }

  const isOwnMessage = (message: Message) => message.sender_id === user?.id
  const otherParticipant = conversation.buyer_id === user?.id ? conversation.seller : conversation.buyer

  return (
    <div className="flex flex-col h-[600px] max-h-[80vh]">
      {/* Chat Header */}
      <CardHeader className="flex-shrink-0 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={otherParticipant?.avatar_url} alt={otherParticipant?.name} />
              <AvatarFallback>
                {otherParticipant?.name?.charAt(0).toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">
                {otherParticipant?.name || 'Unknown User'}
              </CardTitle>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MessageCircle className="w-4 h-4" />
                <span>Chat about: {conversation.listing?.title}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              ${conversation.listing?.price}
            </Badge>
            {onClose && (
              <Button variant="ghost" size="sm" onClick={onClose}>
                ×
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      {/* Messages Area */}
      <CardContent className="flex-1 p-0">
        <ScrollArea ref={scrollAreaRef} className="h-full">
          <div className="p-4 space-y-1">
            {messagesLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  isOwn={isOwnMessage(message)}
                  senderName={isOwnMessage(message) ? 'You' : otherParticipant?.name}
                  senderAvatar={isOwnMessage(message) ? user?.user_metadata?.avatar_url : otherParticipant?.avatar_url}
                />
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>

      {/* Chat Input */}
      <div className="flex-shrink-0 border-t">
        <ChatInput
          onSendMessage={handleSendMessage}
          loading={sendingMessage}
          placeholder={`Message ${otherParticipant?.name || 'the seller'}...`}
        />
      </div>
    </div>
  )
}
