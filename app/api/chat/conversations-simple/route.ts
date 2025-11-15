import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 Creating conversation...')
    const { listing_id, buyer_id, seller_id } = await request.json()
    
    console.log('📝 Data received:', { listing_id, buyer_id, seller_id })

    // First, let's check if the conversation already exists
    const { data: existingConversation, error: findError } = await supabase
      .from('conversations')
      .select('*')
      .eq('listing_id', listing_id)
      .eq('buyer_id', buyer_id)
      .eq('seller_id', seller_id)
      .single()

    if (existingConversation && !findError) {
      console.log('✅ Found existing conversation:', existingConversation.id)
      return NextResponse.json({ conversation: existingConversation }, { status: 200 })
    }

    // Create new conversation
    const { data: conversation, error } = await supabase
      .from('conversations')
      .insert({
        listing_id,
        buyer_id,
        seller_id
      })
      .select()
      .single()

    if (error) {
      console.error('❌ Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    console.log('✅ Created conversation:', conversation.id)
    return NextResponse.json({ conversation }, { status: 201 })
  } catch (err) {
    console.error('❌ API error:', err)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
