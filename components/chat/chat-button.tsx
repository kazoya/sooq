'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { MessageCircle, Loader2 } from 'lucide-react'
import { useGetOrCreateConversation } from '@/lib/chat-hooks'
import { useRouter } from 'next/navigation'
import { useToast } from '@/hooks/use-toast'

interface ChatButtonProps {
  listingId: string
  sellerId: string
  className?: string
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function ChatButton({ 
  listingId, 
  sellerId, 
  className,
  variant = 'default',
  size = 'default'
}: ChatButtonProps) {
  const [loading, setLoading] = useState(false)
  const { getOrCreateConversation } = useGetOrCreateConversation()
  const router = useRouter()
  const { toast } = useToast()

  console.log('💬 ChatButton: Component rendered with:', {
    listingId,
    sellerId,
    loading
  })

  const handleStartChat = async () => {
    console.log('💬 ChatButton: Starting chat for listing:', listingId)
    setLoading(true)
    
    try {
      const conversationId = await getOrCreateConversation(listingId)
      console.log('💬 ChatButton: Conversation created/found:', conversationId)
      
      // Navigate to chat page with conversation ID
      router.push(`/chat?conversation=${conversationId}`)
    } catch (error) {
      console.error('💬 ChatButton: Error starting chat:', error)
      toast({
        title: 'Error',
        description: 'Failed to start chat. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      onClick={handleStartChat}
      disabled={loading}
      className={className}
      variant={variant}
      size={size}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Starting chat...
        </>
      ) : (
        <>
          <MessageCircle className="w-4 h-4 mr-2" />
          Chat with seller
        </>
      )}
    </Button>
  )
}
