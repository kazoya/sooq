import { initializeApp } from 'firebase/app'
import { getFirestore, collection, getDocs, query, where } from 'firebase/firestore'
import { createClient } from '@supabase/supabase-js'

// Load environment variables
import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
}

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Supabase environment variables not found!')
  process.exit(1)
}

const firebaseApp = initializeApp(firebaseConfig)
const firestore = getFirestore(firebaseApp)
const supabase = createClient(supabaseUrl, supabaseKey)

async function migrateListings() {
  try {
    console.log('🔄 Starting migration from Firebase to Supabase...')
    
    // Get all listings from Firebase
    const listingsRef = collection(firestore, 'listings')
    const snapshot = await getDocs(listingsRef)
    
    console.log(`📊 Found ${snapshot.size} listings in Firebase`)
    
    const listings = []
    snapshot.forEach((doc) => {
      const data = doc.data()
      listings.push({
        id: doc.id,
        ...data,
        // Convert Firebase timestamp to ISO string
        postedDate: data.postedDate?.toDate?.()?.toISOString() || new Date().toISOString(),
        created_at: data.postedDate?.toDate?.()?.toISOString() || new Date().toISOString(),
        updated_at: new Date().toISOString(),
        // Generate custom_id if not exists
        custom_id: data.custom_id || `${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).substr(2, 9)}`,
        // Ensure required fields
        is_active: true,
        views: data.views || 0,
        location: data.location || 'Amman, Jordan',
        // Convert imageUrls to image_urls
        image_urls: data.imageUrls || data.image_urls || [],
        // Convert userId to user_id
        user_id: data.userId || data.user_id
      })
    })
    
    console.log('📝 Prepared listings for migration')
    
    // Insert into Supabase
    const { data: insertedListings, error } = await supabase
      .from('listings')
      .upsert(listings, { 
        onConflict: 'id',
        ignoreDuplicates: false 
      })
      .select()
    
    if (error) {
      console.error('❌ Error inserting listings:', error)
      return
    }
    
    console.log(`✅ Successfully migrated ${insertedListings?.length || 0} listings to Supabase`)
    
    // Get all users from Firebase (if you have a users collection)
    try {
      const usersRef = collection(firestore, 'users')
      const usersSnapshot = await getDocs(usersRef)
      
      console.log(`👥 Found ${usersSnapshot.size} users in Firebase`)
      
      const users = []
      usersSnapshot.forEach((doc) => {
        const data = doc.data()
        users.push({
          id: doc.id,
          ...data,
          created_at: data.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
      })
      
      if (users.length > 0) {
        const { data: insertedUsers, error: usersError } = await supabase
          .from('users')
          .upsert(users, { 
            onConflict: 'id',
            ignoreDuplicates: false 
          })
          .select()
        
        if (usersError) {
          console.error('❌ Error inserting users:', usersError)
        } else {
          console.log(`✅ Successfully migrated ${insertedUsers?.length || 0} users to Supabase`)
        }
      }
    } catch (usersError) {
      console.log('ℹ️ No users collection found in Firebase')
    }
    
    console.log('🎉 Migration completed successfully!')
    
  } catch (error) {
    console.error('❌ Migration failed:', error)
  }
}

// Run migration
migrateListings()
