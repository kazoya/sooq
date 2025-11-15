'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { Message } from '@/lib/chat-hooks'
import NextImage from 'next/image'
import { User } from 'lucide-react'

interface ChatMessageProps {
  message: Message
  isOwn: boolean
  senderName?: string
  senderAvatar?: string
}

export function ChatMessage({ message, isOwn, senderName, senderAvatar }: ChatMessageProps) {
  const formatTime = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true })
  }

  return (
    <div className={cn(
      "flex gap-3 mb-4",
      isOwn ? "flex-row-reverse" : "flex-row"
    )}>
      {!isOwn && (
        <Avatar className="w-8 h-8 flex-shrink-0">
          <AvatarImage src={senderAvatar} alt={senderName} />
          <AvatarFallback>
            {senderName ? senderName.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
          </AvatarFallback>
        </Avatar>
      )}
      
      <div className={cn(
        "flex flex-col max-w-[70%]",
        isOwn ? "items-end" : "items-start"
      )}>
        {!isOwn && senderName && (
          <span className="text-xs text-muted-foreground mb-1 px-2">
            {senderName}
          </span>
        )}
        
        <Card className={cn(
          "px-3 py-2",
          isOwn 
            ? "bg-primary text-primary-foreground" 
            : "bg-muted"
        )}>
          {message.message_type === 'image' && message.image_url ? (
            <div className="space-y-2">
              <NextImage
                src={message.image_url}
                alt="Shared image"
                width={200}
                height={200}
                className="rounded-md object-cover"
              />
              {message.content && (
                <p className="text-sm">{message.content}</p>
              )}
            </div>
          ) : (
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          )}
        </Card>
        
        <span className="text-xs text-muted-foreground mt-1 px-2">
          {formatTime(message.created_at)}
          {isOwn && !message.is_read && (
            <span className="ml-1">• Unread</span>
          )}
        </span>
      </div>
      
      {isOwn && (
        <Avatar className="w-8 h-8 flex-shrink-0">
          <AvatarImage src={senderAvatar} alt={senderName} />
          <AvatarFallback>
            {senderName ? senderName.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  )
}
