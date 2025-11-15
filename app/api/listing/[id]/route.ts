import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    console.log('🔍 Looking for listing with ID:', id)

    // Try to find by custom_id first
    let { data: listing, error } = await supabase
      .from('listings')
      .select('*')
      .eq('custom_id', id)
      .eq('is_active', true)
      .single()

    console.log('🔍 Custom ID search result:', { listing, error })

    // If not found by custom_id, try by id
    if (!listing && !error) {
      const result = await supabase
        .from('listings')
        .select('*')
        .eq('id', id)
        .eq('is_active', true)
        .single()
      
      listing = result.data
      error = result.error
      console.log('🔍 ID search result:', { listing, error })
    }

    if (error) {
      console.error('❌ Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 404 })
    }

    if (!listing) {
      console.error('❌ No listing found')
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 })
    }

    console.log('✅ Found listing:', listing.title)
    return NextResponse.json({ listing })
  } catch (error) {
    console.error('❌ API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
