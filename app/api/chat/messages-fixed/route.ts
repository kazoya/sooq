import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Use service role key for admin operations
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey
const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const conversationId = searchParams.get('conversation_id')

    if (!conversationId) {
      return NextResponse.json({ error: 'conversation_id is required' }, { status: 400 })
    }

    const { data: messages, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('❌ Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ messages }, { status: 200 })
  } catch (err: any) {
    console.error('❌ API error:', err)
    return NextResponse.json({ 
      error: err.message || 'Unknown error'
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { conversation_id, sender_id, message } = await request.json()
    
    console.log('📝 Sending message:', { conversation_id, sender_id, message })

    const { data: newMessage, error } = await supabase
      .from('messages')
      .insert({
        conversation_id,
        sender_id,
        message,
        is_question: message.includes('?') || message.includes('؟')
      })
      .select()
      .single()

    if (error) {
      console.error('❌ Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    console.log('✅ Message sent:', newMessage.id)
    return NextResponse.json({ message: newMessage }, { status: 201 })
  } catch (err: any) {
    console.error('❌ API error:', err)
    return NextResponse.json({ 
      error: err.message || 'Unknown error'
    }, { status: 500 })
  }
}
