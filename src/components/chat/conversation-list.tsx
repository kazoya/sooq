'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MessageCircle, Phone, Mail, MapPin, Calendar, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useConversations, type Conversation } from '@/lib/chat-hooks'
import { useSupabase } from '@/lib/supabase-provider'
import { formatDistanceToNow } from 'date-fns'
import NextImage from 'next/image'

interface ConversationListProps {
  onSelectConversation: (conversation: Conversation) => void
  selectedConversationId?: string
}

export function ConversationList({ onSelectConversation, selectedConversationId }: ConversationListProps) {
  const { user } = useSupabase()
  const { conversations, loading } = useConversations()
  const [searchTerm, setSearchTerm] = useState('')

  const filteredConversations = conversations.filter(conversation => {
    if (!searchTerm) return true
    
    const searchLower = searchTerm.toLowerCase()
    return (
      conversation.listing?.title.toLowerCase().includes(searchLower) ||
      conversation.buyer?.name.toLowerCase().includes(searchLower) ||
      conversation.seller?.name.toLowerCase().includes(searchLower) ||
      conversation.last_message_preview.toLowerCase().includes(searchLower)
    )
  })

  const getUnreadCount = (conversation: Conversation) => {
    return user?.id === conversation.buyer_id 
      ? conversation.buyer_unread_count 
      : conversation.seller_unread_count
  }

  const getOtherParticipant = (conversation: Conversation) => {
    return user?.id === conversation.buyer_id ? conversation.seller : conversation.buyer
  }

  if (loading) {
    return (
      <Card className="h-[600px]">
        <CardHeader>
          <CardTitle>Conversations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-[600px] max-h-[80vh]">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Conversations</CardTitle>
          <Badge variant="secondary">
            {conversations.length}
          </Badge>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100%-120px)]">
          {filteredConversations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No conversations yet</p>
              <p className="text-sm">Start chatting about items you're interested in!</p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredConversations.map((conversation) => {
                const otherParticipant = getOtherParticipant(conversation)
                const unreadCount = getUnreadCount(conversation)
                const isSelected = selectedConversationId === conversation.id

                return (
                  <div
                    key={conversation.id}
                    className={`p-4 border-b cursor-pointer hover:bg-muted/50 transition-colors ${
                      isSelected ? 'bg-muted' : ''
                    }`}
                    onClick={() => onSelectConversation(conversation)}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="w-12 h-12 flex-shrink-0">
                        <AvatarImage src={otherParticipant?.avatar_url} alt={otherParticipant?.name} />
                        <AvatarFallback>
                          {otherParticipant?.name?.charAt(0).toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium truncate">
                            {otherParticipant?.name || 'Unknown User'}
                          </h4>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(conversation.last_message_at), { addSuffix: true })}
                            </span>
                            {unreadCount > 0 && (
                              <Badge variant="destructive" className="text-xs">
                                {unreadCount}
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <MessageCircle className="w-3 h-3" />
                            <span className="truncate">{conversation.listing?.title}</span>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            ${conversation.listing?.price}
                          </Badge>
                        </div>
                        
                        <p className={`text-sm truncate ${
                          unreadCount > 0 ? 'font-medium' : 'text-muted-foreground'
                        }`}>
                          {conversation.last_message_preview}
                        </p>
                      </div>
                      
                      {conversation.listing?.image_urls?.[0] && (
                        <div className="w-12 h-12 flex-shrink-0 ml-2">
                          <NextImage
                            src={conversation.listing.image_urls[0]}
                            alt={conversation.listing.title}
                            width={48}
                            height={48}
                            className="rounded-md object-cover w-full h-full"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
