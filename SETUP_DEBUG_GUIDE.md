# 🚀 Project Setup & Debug Guide

## ✅ What's Already Working

1. **Dependencies Installed**: 
   - ✅ `@supabase/supabase-js@2.76.1`
   - ✅ `date-fns@3.6.0`
   - ✅ All existing dependencies

2. **Development Server**: 
   - ✅ Running on port 9002
   - ✅ No build errors detected

## 🔧 What You Need to Set Up

### 1. Environment Variables (CRITICAL)

Create `.env.local` file in your project root with:

```env
# Supabase Configuration (REPLACE WITH YOUR ACTUAL VALUES)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Firebase Configuration (for migration - optional)
NEXT_PUBLIC_FIREBASE_PROJECT_ID=classifiedly-d1bux
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyBYzie4rtDpi2-K4nImsGwh2vPyWU0A7Bc
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=classifiedly-d1bux.firebaseapp.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=20612644738
NEXT_PUBLIC_FIREBASE_APP_ID=1:20612644738:web:70567bff0497ff53fd199b
```

### 2. Supabase Project Setup

1. **Create Supabase Project**:
   - Go to [supabase.com/dashboard](https://supabase.com/dashboard)
   - Create new project
   - Get your project URL and keys

2. **Run Database Schema**:
   - Copy contents of `lib/database-schema.sql`
   - Paste in Supabase SQL Editor
   - Run the schema

3. **Run Chat Schema**:
   - Copy contents of `lib/chat-schema.sql`
   - Paste in Supabase SQL Editor
   - Run the schema

### 3. Update Your Application Files

Replace your current files with the Supabase versions:

```bash
# Backup current files
cp app/layout.tsx app/layout-firebase-backup.tsx
cp app/list-item/page.tsx app/list-item/page-firebase-backup.tsx

# Use Supabase versions
cp app/layout-supabase.tsx app/layout.tsx
cp app/list-item/page-supabase.tsx app/list-item/page.tsx
```

### 4. Create Chat Pages

You need to create the chat pages. Here are the missing files:

#### A. Main Chat Page (`app/chat/page.tsx`)
```tsx
'use client'

import { useState } from 'react'
import { ConversationList } from '@/components/chat/conversation-list'
import { ChatWindow } from '@/components/chat/chat-window'
import { useConversations, type Conversation } from '@/lib/chat-hooks'

export default function ChatPage() {
  const { conversations, loading } = useConversations()
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)

  if (loading) {
    return <div>Loading conversations...</div>
  }

  return (
    <div className="container mx-auto max-w-6xl py-8 px-4">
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
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <p>Select a conversation to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
```

#### B. Chat Button Component (`components/chat/chat-button.tsx`)
```tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { MessageCircle } from 'lucide-react'
import { useGetOrCreateConversation } from '@/lib/chat-hooks'
import { useRouter } from 'next/navigation'
import { useToast } from '@/hooks/use-toast'

interface ChatButtonProps {
  listingId: string
  sellerId: string
  className?: string
}

export function ChatButton({ listingId, sellerId, className }: ChatButtonProps) {
  const [loading, setLoading] = useState(false)
  const { getOrCreateConversation } = useGetOrCreateConversation()
  const router = useRouter()
  const { toast } = useToast()

  const handleStartChat = async () => {
    console.log('💬 ChatButton: Starting chat for listing:', listingId)
    setLoading(true)
    
    try {
      const conversationId = await getOrCreateConversation(listingId)
      console.log('💬 ChatButton: Conversation created/found:', conversationId)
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
    >
      <MessageCircle className="w-4 h-4 mr-2" />
      {loading ? 'Starting chat...' : 'Chat with seller'}
    </Button>
  )
}
```

### 5. Update Item Page

Add chat functionality to your item page (`app/item/[id]/page.tsx`):

```tsx
// Add this import
import { ChatButton } from '@/components/chat/chat-button'

// Add this component in your item page JSX
<ChatButton 
  listingId={listing.id} 
  sellerId={listing.user_id}
  className="w-full"
/>
```

## 🐛 Common Issues & Solutions

### Issue 1: "Supabase client not initialized"
**Solution**: Make sure your `.env.local` has the correct Supabase URL and keys.

### Issue 2: "Database schema not found"
**Solution**: Run the SQL schemas in your Supabase dashboard.

### Issue 3: "Real-time not working"
**Solution**: Check if RLS policies are correctly set up in Supabase.

### Issue 4: "Images not uploading"
**Solution**: 
1. Create a `public` bucket in Supabase Storage
2. Set bucket as public
3. Check storage policies

## 🔍 Debug Console Logs

With the logging I've added, you'll see detailed console output:

- 🔍 `useConversations` - Conversation fetching
- 💬 `useMessages` - Message loading
- 📤 `useSendMessage` - Message sending
- 📝 `ChatInput` - Input handling
- 💬 `ChatWindow` - Chat interface

## 🚀 Next Steps

1. **Set up Supabase project** (most important!)
2. **Add environment variables**
3. **Run database schemas**
4. **Create the missing chat pages**
5. **Test the functionality**

## 📞 Need Help?

Check the browser console for detailed logs. The emoji prefixes will help you identify which component is having issues:

- 🔍 = Data fetching
- 💬 = Chat functionality  
- 📤 = Message sending
- 📝 = Input handling
- 👁️ = Read status

---

**Ready to test?** Set up your Supabase project first, then we can test the chat functionality!
