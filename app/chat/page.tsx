'use client'

import { useState } from 'react'
import { ConversationList } from '@/components/chat/conversation-list'
import { ChatWindow } from '@/components/chat/chat-window'
import { useConversations, type Conversation } from '@/lib/chat-hooks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MessageCircle, Loader2 } from 'lucide-react'

export default function ChatPage() {
  const { conversations, loading, error } = useConversations()
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)

  console.log('💬 ChatPage: Component rendered with:', {
    conversationsCount: conversations.length,
    loading,
    error,
    selectedConversationId: selectedConversation?.id
  })

  if (loading) {
    return (
      <div className="container mx-auto max-w-6xl py-8 px-4">
        <Card className="h-[600px] flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p>Loading conversations...</p>
          </div>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto max-w-6xl py-8 px-4">
        <Card className="h-[600px] flex items-center justify-center">
          <div className="text-center">
            <MessageCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Error Loading Conversations</h3>
            <p className="text-muted-foreground">{error}</p>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-6xl py-8 px-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Messages</h1>
        <p className="text-muted-foreground">Chat with buyers and sellers</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        <div className="lg:col-span-1">
          <ConversationList
            onSelectConversation={setSelectedConversation}
            selectedConversationId={selectedConversation?.id}
          />
        </div>
        <div className="lg:col-span-2">
          {selectedConversation ? (
            <ChatWindow conversation={selectedConversation} />
          ) : (
            <Card className="h-full flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No conversation selected</h3>
                <p>Select a conversation from the list to start chatting</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
