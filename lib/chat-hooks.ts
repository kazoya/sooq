import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  message_type: 'text' | 'image' | 'system'
  is_read: boolean
  created_at: string
  updated_at: string
  image_url?: string
  image_path?: string
}

export interface Conversation {
  id: string
  listing_id: string
  buyer_id: string
  seller_id: string
  created_at: string
  updated_at: string
  is_active: boolean
  last_message_at: string
  last_message_preview: string
  buyer_unread_count: number
  seller_unread_count: number
  listing?: {
    id: string
    title: string
    price: number
    image_urls: string[]
  }
  buyer?: {
    id: string
    name: string
    avatar_url?: string
  }
  seller?: {
    id: string
    name: string
    avatar_url?: string
  }
}

// Hook for fetching user's conversations
export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  console.log('🔍 useConversations: Hook initialized')

  useEffect(() => {
    console.log('🔍 useConversations: useEffect triggered, fetching conversations')
    fetchConversations()

    // Subscribe to real-time changes
    console.log('🔍 useConversations: Setting up real-time subscription')
    const subscription = supabase
      .channel('conversations')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'conversations' },
        (payload: RealtimePostgresChangesPayload<Conversation>) => {
          console.log('🔍 useConversations: Real-time change received!', {
            event: payload.eventType,
            table: payload.table,
            new: payload.new,
            old: payload.old
          })
          fetchConversations()
        }
      )
      .subscribe((status) => {
        console.log('🔍 useConversations: Subscription status:', status)
      })

    return () => {
      console.log('🔍 useConversations: Cleaning up subscription')
      subscription.unsubscribe()
    }
  }, [])

  const fetchConversations = async () => {
    console.log('🔍 useConversations: fetchConversations called')
    try {
      setLoading(true)
      console.log('🔍 useConversations: Fetching conversations from Supabase')
      
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          listing:listings(id, title, price, image_urls),
          buyer:buyer_id(id, name, avatar_url),
          seller:seller_id(id, name, avatar_url)
        `)
        .eq('is_active', true)
        .order('updated_at', { ascending: false })

      console.log('🔍 useConversations: Supabase response:', { data, error })

      if (error) {
        console.error('🔍 useConversations: Supabase error:', error)
        throw error
      }
      
      console.log('🔍 useConversations: Setting conversations:', data?.length || 0, 'items')
      setConversations(data || [])
    } catch (err) {
      console.error('🔍 useConversations: Error in fetchConversations:', err)
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      console.log('🔍 useConversations: Setting loading to false')
      setLoading(false)
    }
  }

  console.log('🔍 useConversations: Returning state:', { 
    conversationsCount: conversations.length, 
    loading, 
    error 
  })

  return { conversations, loading, error, refetch: fetchConversations }
}

// Hook for fetching messages in a conversation
export function useMessages(conversationId: string) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  console.log('💬 useMessages: Hook initialized with conversationId:', conversationId)

  useEffect(() => {
    console.log('💬 useMessages: useEffect triggered for conversationId:', conversationId)
    if (conversationId) {
      console.log('💬 useMessages: Fetching messages for conversation:', conversationId)
      fetchMessages()
    } else {
      console.log('💬 useMessages: No conversationId provided, skipping fetch')
    }
  }, [conversationId])

  useEffect(() => {
    if (conversationId) {
      console.log('💬 useMessages: Setting up real-time subscription for conversation:', conversationId)
      // Subscribe to real-time changes for this conversation
      const subscription = supabase
        .channel(`messages-${conversationId}`)
        .on(
          'postgres_changes',
          { 
            event: '*', 
            schema: 'public', 
            table: 'messages',
            filter: `conversation_id=eq.${conversationId}`
          },
          (payload: RealtimePostgresChangesPayload<Message>) => {
            console.log('💬 useMessages: Real-time message change received!', {
              event: payload.eventType,
              table: payload.table,
              conversationId,
              new: payload.new,
              old: payload.old
            })
            fetchMessages()
          }
        )
        .subscribe((status) => {
          console.log('💬 useMessages: Message subscription status:', status)
        })

      return () => {
        console.log('💬 useMessages: Cleaning up message subscription for:', conversationId)
        subscription.unsubscribe()
      }
    }
  }, [conversationId])

  const fetchMessages = async () => {
    console.log('💬 useMessages: fetchMessages called for conversation:', conversationId)
    try {
      setLoading(true)
      console.log('💬 useMessages: Fetching messages from Supabase')
      
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })

      console.log('💬 useMessages: Supabase response:', { 
        dataCount: data?.length || 0, 
        error 
      })

      if (error) {
        console.error('💬 useMessages: Supabase error:', error)
        throw error
      }
      
      console.log('💬 useMessages: Setting messages:', data?.length || 0, 'items')
      setMessages(data || [])
    } catch (err) {
      console.error('💬 useMessages: Error in fetchMessages:', err)
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      console.log('💬 useMessages: Setting loading to false')
      setLoading(false)
    }
  }

  console.log('💬 useMessages: Returning state:', { 
    messagesCount: messages.length, 
    loading, 
    error,
    conversationId 
  })

  return { messages, loading, error, refetch: fetchMessages }
}

// Hook for sending a message
export function useSendMessage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  console.log('📤 useSendMessage: Hook initialized')

  const sendMessage = async (
    conversationId: string,
    content: string,
    messageType: 'text' | 'image' = 'text',
    imageUrl?: string,
    imagePath?: string
  ) => {
    console.log('📤 useSendMessage: sendMessage called with:', {
      conversationId,
      content: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
      messageType,
      imageUrl,
      imagePath
    })

    try {
      setLoading(true)
      setError(null)
      
      console.log('📤 useSendMessage: Getting current user')
      const { data: userData, error: userError } = await supabase.auth.getUser()
      
      if (userError) {
        console.error('📤 useSendMessage: Error getting user:', userError)
        throw userError
      }

      if (!userData.user?.id) {
        console.error('📤 useSendMessage: No user ID found')
        throw new Error('User not authenticated')
      }

      console.log('📤 useSendMessage: User authenticated:', userData.user.id)
      
      const messageData = {
        conversation_id: conversationId,
        sender_id: userData.user.id,
        content,
        message_type: messageType,
        image_url: imageUrl,
        image_path: imagePath
      }

      console.log('📤 useSendMessage: Inserting message:', messageData)
      
      const { data, error } = await supabase
        .from('messages')
        .insert([messageData])
        .select()
        .single()

      console.log('📤 useSendMessage: Supabase response:', { data, error })

      if (error) {
        console.error('📤 useSendMessage: Supabase error:', error)
        throw error
      }

      console.log('📤 useSendMessage: Message sent successfully:', data)
      return data
    } catch (err) {
      console.error('📤 useSendMessage: Error in sendMessage:', err)
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      console.log('📤 useSendMessage: Setting loading to false')
      setLoading(false)
    }
  }

  console.log('📤 useSendMessage: Returning state:', { loading, error })

  return { sendMessage, loading, error }
}

// Hook for getting or creating a conversation
export function useGetOrCreateConversation() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  console.log('💬 useGetOrCreateConversation: Hook initialized')

  const getOrCreateConversation = async (listingId: string) => {
    console.log('💬 useGetOrCreateConversation: getOrCreateConversation called with listingId:', listingId)

    try {
      setLoading(true)
      setError(null)
      
      console.log('💬 useGetOrCreateConversation: Getting current user')
      const { data: userData, error: userError } = await supabase.auth.getUser()
      
      if (userError) {
        console.error('💬 useGetOrCreateConversation: Error getting user:', userError)
        throw userError
      }

      if (!userData.user?.id) {
        console.error('💬 useGetOrCreateConversation: No user ID found')
        throw new Error('User not authenticated')
      }

      console.log('💬 useGetOrCreateConversation: User authenticated:', userData.user.id)
      console.log('💬 useGetOrCreateConversation: Calling RPC function with:', {
        p_listing_id: listingId,
        p_buyer_id: userData.user.id
      })
      
      const { data, error } = await supabase.rpc('get_or_create_conversation', {
        p_listing_id: listingId,
        p_buyer_id: userData.user.id
      })

      console.log('💬 useGetOrCreateConversation: RPC response:', { data, error })

      if (error) {
        console.error('💬 useGetOrCreateConversation: RPC error:', error)
        throw error
      }

      console.log('💬 useGetOrCreateConversation: Conversation created/found:', data)
      return data
    } catch (err) {
      console.error('💬 useGetOrCreateConversation: Error in getOrCreateConversation:', err)
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      console.log('💬 useGetOrCreateConversation: Setting loading to false')
      setLoading(false)
    }
  }

  console.log('💬 useGetOrCreateConversation: Returning state:', { loading, error })

  return { getOrCreateConversation, loading, error }
}

// Hook for marking messages as read
export function useMarkAsRead() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  console.log('👁️ useMarkAsRead: Hook initialized')

  const markAsRead = async (conversationId: string) => {
    console.log('👁️ useMarkAsRead: markAsRead called with conversationId:', conversationId)

    try {
      setLoading(true)
      setError(null)
      
      console.log('👁️ useMarkAsRead: Getting current user')
      const { data: userData, error: userError } = await supabase.auth.getUser()
      
      if (userError) {
        console.error('👁️ useMarkAsRead: Error getting user:', userError)
        throw userError
      }

      if (!userData.user?.id) {
        console.error('👁️ useMarkAsRead: No user ID found')
        throw new Error('User not authenticated')
      }

      console.log('👁️ useMarkAsRead: User authenticated:', userData.user.id)
      console.log('👁️ useMarkAsRead: Calling RPC function with:', {
        p_conversation_id: conversationId,
        p_user_id: userData.user.id
      })
      
      const { error } = await supabase.rpc('mark_messages_as_read', {
        p_conversation_id: conversationId,
        p_user_id: userData.user.id
      })

      console.log('👁️ useMarkAsRead: RPC response:', { error })

      if (error) {
        console.error('👁️ useMarkAsRead: RPC error:', error)
        throw error
      }

      console.log('👁️ useMarkAsRead: Messages marked as read successfully')
    } catch (err) {
      console.error('👁️ useMarkAsRead: Error in markAsRead:', err)
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      console.log('👁️ useMarkAsRead: Setting loading to false')
      setLoading(false)
    }
  }

  console.log('👁️ useMarkAsRead: Returning state:', { loading, error })

  return { markAsRead, loading, error }
}

// Hook for getting conversation by listing
export function useConversationByListing(listingId: string) {
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (listingId) {
      fetchConversation()
    }
  }, [listingId])

  const fetchConversation = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          listing:listings(id, title, price, image_urls),
          buyer:buyer_id(id, name, avatar_url),
          seller:seller_id(id, name, avatar_url)
        `)
        .eq('listing_id', listingId)
        .eq('is_active', true)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      setConversation(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return { conversation, loading, error, refetch: fetchConversation }
}
