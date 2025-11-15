/**
 * Migration script to convert from Firebase to Supabase
 * This script helps migrate existing data and provides setup instructions
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { createClient } from '@supabase/supabase-js';

// Firebase configuration (from your existing config)
const firebaseConfig = {
  projectId: "classifiedly-d1bux",
  appId: "1:20612644738:web:70567bff0497ff53fd199b",
  apiKey: "AIzaSyBYzie4rtDpi2-K4nImsGwh2vPyWU0A7Bc",
  authDomain: "classifiedly-d1bux.firebaseapp.com",
  messagingSenderId: "20612644738"
};

// Supabase configuration (replace with your actual values)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

interface FirebaseListing {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: string;
  imageUrls?: string[];
  userId: string;
  postedDate: any;
  location?: string;
}

interface SupabaseListing {
  title: string;
  description: string;
  price: number;
  category: string;
  condition: string;
  image_urls?: string[];
  image_paths?: string[];
  user_id: string;
  posted_date: string;
  location: string;
  is_active: boolean;
}

async function migrateListings() {
  console.log('🚀 Starting migration from Firebase to Supabase...');

  // Initialize Firebase
  const firebaseApp = initializeApp(firebaseConfig);
  const firestore = getFirestore(firebaseApp);
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    // Fetch all listings from Firebase
    console.log('📥 Fetching listings from Firebase...');
    const listingsSnapshot = await getDocs(collection(firestore, 'listings'));
    const firebaseListings: FirebaseListing[] = [];
    
    listingsSnapshot.forEach((doc) => {
      const data = doc.data();
      firebaseListings.push({
        id: doc.id,
        ...data
      } as FirebaseListing);
    });

    console.log(`📊 Found ${firebaseListings.length} listings to migrate`);

    // Transform and insert into Supabase
    console.log('📤 Migrating listings to Supabase...');
    const supabaseListings: SupabaseListing[] = firebaseListings.map(listing => ({
      title: listing.title,
      description: listing.description,
      price: listing.price,
      category: listing.category,
      condition: listing.condition,
      image_urls: listing.imageUrls || [],
      image_paths: [], // Will be populated when images are migrated
      user_id: listing.userId,
      posted_date: listing.postedDate?.toDate?.()?.toISOString() || new Date().toISOString(),
      location: listing.location || 'Amman, Jordan',
      is_active: true
    }));

    // Insert listings into Supabase
    const { data, error } = await supabase
      .from('listings')
      .insert(supabaseListings)
      .select();

    if (error) {
      console.error('❌ Error inserting listings:', error);
      return;
    }

    console.log(`✅ Successfully migrated ${data?.length || 0} listings to Supabase`);

    // TODO: Migrate images from Firebase Storage to Supabase Storage
    console.log('🖼️  Image migration not implemented yet. You will need to:');
    console.log('   1. Download images from Firebase Storage');
    console.log('   2. Upload them to Supabase Storage with the naming convention: [itemid]_image1, [itemid]_image2, etc.');
    console.log('   3. Update the image_paths field in the listings table');

  } catch (error) {
    console.error('❌ Migration failed:', error);
  }
}

// Setup instructions
export function printSetupInstructions() {
  console.log(`
🔧 SUPABASE SETUP INSTRUCTIONS
==============================

1. Create a Supabase project:
   - Go to https://supabase.com/dashboard
   - Click "New Project"
   - Choose your organization and create the project

2. Set up your environment variables:
   - Copy .env.example to .env.local
   - Fill in your Supabase project URL and keys:
     NEXT_PUBLIC_SUPABASE_URL=your_project_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
     SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

3. Set up the database schema:
   - Run the SQL from lib/database-schema.sql in your Supabase SQL editor
   - This will create the listings table and necessary policies

4. Set up storage:
   - Go to Storage in your Supabase dashboard
   - Create a bucket named 'public'
   - Set it as public
   - Configure the storage policies from the schema file

5. Update your app:
   - Replace Firebase imports with Supabase imports
   - Update your components to use the new Supabase hooks
   - Test the image upload functionality

6. Run the migration:
   - Set up your environment variables
   - Run: npx tsx scripts/migrate-to-supabase.ts
   - This will migrate your existing listings

7. Update your app layout:
   - Replace FirebaseProvider with SupabaseProvider
   - Update authentication to use Supabase Auth

📝 NAMING CONVENTION FOR IMAGES
===============================
Images should be stored in Supabase Storage with the following naming:
- Path: images/[itemid]_image1.jpg
- Path: images/[itemid]_image2.jpg
- etc.

This matches the PostgresTools extension pattern you mentioned.
`);
}

// Run migration if this script is executed directly
if (require.main === module) {
  printSetupInstructions();
  
  // Check if environment variables are set
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.log('❌ Please set up your environment variables first!');
    process.exit(1);
  }
  
  migrateListings();
}

export { migrateListings, printSetupInstructions };
