import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

// Hook for fetching listings
export function useListings() {
  const [listings, setListings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchListings()

    // Subscribe to real-time changes
    const subscription = supabase
      .channel('listings')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'listings' },
        (payload: RealtimePostgresChangesPayload<any>) => {
          console.log('Change received!', payload)
          fetchListings() // Refetch on any change
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const fetchListings = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('is_active', true)
        .order('posted_date', { ascending: false })

      if (error) throw error
      setListings(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return { listings, loading, error, refetch: fetchListings }
}

// Hook for fetching a single listing
export function useListing(id: string) {
  const [listing, setListing] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (id) {
      fetchListing()
    }
  }, [id])

  const fetchListing = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log('🔍 useListing: Fetching listing with ID:', id)
      
      // Try to find by custom_id first, then by id
      let { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('custom_id', id)
        .eq('is_active', true)
        .single()

      // If not found by custom_id, try by id
      if (!data && !error) {
        console.log('🔍 useListing: Not found by custom_id, trying by id')
        const result = await supabase
          .from('listings')
          .select('*')
          .eq('id', id)
          .eq('is_active', true)
          .single()
        
        data = result.data
        error = result.error
      }

      if (error) {
        console.log('🔍 useListing: Error fetching listing:', error)
        throw error
      }
      
      console.log('🔍 useListing: Found listing:', data?.title)
      setListing(data)
    } catch (err) {
      console.log('🔍 useListing: Error occurred:', err)
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return { listing, loading, error, refetch: fetchListing }
}

// Hook for fetching listings by category
export function useListingsByCategory(category: string) {
  const [listings, setListings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (category) {
      fetchListingsByCategory()
    }
  }, [category])

  const fetchListingsByCategory = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('category', category)
        .eq('is_active', true)
        .order('posted_date', { ascending: false })

      if (error) throw error
      setListings(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return { listings, loading, error, refetch: fetchListingsByCategory }
}

// Hook for creating a listing
export function useCreateListing() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createListing = async (listingData: any) => {
    try {
      setLoading(true)
      setError(null)
      
      const { data, error } = await supabase
        .from('listings')
        .insert([listingData])
        .select()
        .single()

      if (error) throw error
      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return { createListing, loading, error }
}
