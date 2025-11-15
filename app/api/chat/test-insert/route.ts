import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function POST(request: NextRequest) {
  try {
    const { listing_id, buyer_id, seller_id } = await request.json()
    
    console.log('📝 Attempting to insert:', { listing_id, buyer_id, seller_id })

    const { data, error } = await supabase
      .from('conversations')
      .insert({
        listing_id,
        buyer_id,
        seller_id
      })
      .select()
      .single()

    if (error) {
      console.error('❌ Error:', error)
      return NextResponse.json({ 
        error: error.message,
        details: error,
        hint: error.hint
      }, { status: 500 })
    }

    console.log('✅ Success:', data)
    return NextResponse.json({ conversation: data }, { status: 201 })
  } catch (err: any) {
    console.error('❌ Catch error:', err)
    return NextResponse.json({ 
      error: err.message || 'Unknown error',
      stack: err.stack
    }, { status: 500 })
  }
}
