# Firebase to Supabase Migration Guide

This guide will help you migrate your Sooq classifieds platform from Firebase to Supabase, implementing the image storage pattern you requested with `[itemid]_image1`, `[itemid]_image2`, etc.

## 🎯 Migration Overview

- **From**: Firebase Firestore + Firebase Storage
- **To**: Supabase PostgreSQL + Supabase Storage
- **Image Naming**: `[itemid]_image1.jpg`, `[itemid]_image2.jpg`, etc.
- **Storage**: Public folder in Supabase Storage

## 📋 Prerequisites

1. **Supabase Account**: Create at [supabase.com](https://supabase.com)
2. **Node.js**: Version 18 or higher
3. **PostgresTools Extension**: Install in VS Code for PostgreSQL support

## 🚀 Step 1: Set Up Supabase Project

### 1.1 Create Supabase Project
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Choose your organization
4. Fill in project details:
   - **Name**: `sooq-classifieds`
   - **Database Password**: Generate a strong password
   - **Region**: Choose closest to your users

### 1.2 Get Your Credentials
After project creation, go to **Settings > API** and copy:
- **Project URL**: `https://your-project-ref.supabase.co`
- **Anon Key**: `eyJ...` (public key)
- **Service Role Key**: `eyJ...` (secret key)

## 🔧 Step 2: Environment Setup

### 2.1 Install Dependencies
```bash
npm install @supabase/supabase-js
```

### 2.2 Create Environment File
Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Keep Firebase for migration (optional)
NEXT_PUBLIC_FIREBASE_PROJECT_ID=classifiedly-d1bux
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyBYzie4rtDpi2-K4nImsGwh2vPyWU0A7Bc
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=classifiedly-d1bux.firebaseapp.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=20612644738
NEXT_PUBLIC_FIREBASE_APP_ID=1:20612644738:web:70567bff0497ff53fd199b
```

## 🗄️ Step 3: Database Setup

### 3.1 Run Database Schema
1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `lib/database-schema.sql`
4. Click **Run** to execute the schema

This will create:
- `listings` table with proper structure
- `users` table for user management
- `categories` table with default categories
- Row Level Security (RLS) policies
- Storage bucket and policies

### 3.2 Set Up Storage Bucket
1. Go to **Storage** in your Supabase dashboard
2. Create a new bucket named `public`
3. Set it as **Public**
4. The storage policies are already configured in the schema

## 🔌 Step 4: PostgresTools Extension Setup

### 4.1 Install PostgresTools Extension
1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Search for "PostgresTools"
4. Install the extension

### 4.2 Configure PostgresTools
1. Update `postgrestools.jsonc` with your database credentials:
```jsonc
{
  "db": {
    "host": "db.your-project-ref.supabase.co",
    "port": 5432,
    "user": "postgres",
    "password": "your-db-password",
    "database": "postgres",
    "ssl": true
  }
}
```

### 4.3 Get Database Connection Details
1. Go to **Settings > Database** in Supabase
2. Copy the connection details:
   - **Host**: `db.your-project-ref.supabase.co`
   - **Port**: `5432`
   - **Database**: `postgres`
   - **Username**: `postgres`
   - **Password**: Your database password

## 📱 Step 5: Update Your Application

### 5.1 Replace Firebase with Supabase
Replace your current layout with the Supabase version:

```bash
# Backup current layout
cp app/layout.tsx app/layout-firebase-backup.tsx

# Use Supabase layout
cp app/layout-supabase.tsx app/layout.tsx
```

### 5.2 Update Listing Form
Replace your current listing form:

```bash
# Backup current form
cp app/list-item/page.tsx app/list-item/page-firebase-backup.tsx

# Use Supabase form
cp app/list-item/page-supabase.tsx app/list-item/page.tsx
```

### 5.3 Update Other Components
You'll need to update other components that use Firebase:

1. **Browse page**: Update to use `useListings()` hook
2. **Item detail page**: Update to use `useListing(id)` hook
3. **Category pages**: Update to use `useListingsByCategory(category)` hook

## 🖼️ Step 6: Image Storage Implementation

### 6.1 Image Naming Convention
Images are stored with the following pattern:
- **Path**: `images/[itemid]_image1.jpg`
- **Path**: `images/[itemid]_image2.jpg`
- **Path**: `images/[itemid]_image3.jpg`
- etc.

### 6.2 Image Upload Process
1. User selects images
2. Form creates listing with `is_active: false`
3. Images upload to Supabase Storage with naming convention
4. Listing updates with image URLs and `is_active: true`

### 6.3 Image Service Functions
The `lib/image-service.ts` provides:
- `uploadImage()`: Upload single image
- `uploadMultipleImages()`: Upload multiple images
- `deleteImage()`: Delete image
- `getImageUrl()`: Get public URL
- `listItemImages()`: List all images for an item

## 🔄 Step 7: Data Migration

### 7.1 Run Migration Script
```bash
# Set up environment variables first
npx tsx scripts/migrate-to-supabase.ts
```

This will:
- Export all listings from Firebase Firestore
- Transform data to Supabase format
- Insert into Supabase database
- Provide instructions for image migration

### 7.2 Manual Image Migration
For existing images, you'll need to:
1. Download images from Firebase Storage
2. Rename them according to the convention
3. Upload to Supabase Storage
4. Update the `image_paths` field in the database

## 🧪 Step 8: Testing

### 8.1 Test Image Upload
1. Go to `/list-item`
2. Upload some test images
3. Verify they appear in Supabase Storage with correct naming
4. Check the database for correct URLs

### 8.2 Test PostgresTools
1. Create a `.sql` file
2. Write some PostgreSQL queries
3. Verify you get autocompletion and linting
4. Test with your actual database connection

### 8.3 Test Real-time Features
1. Create a listing in one browser
2. Check if it appears in another browser (real-time updates)
3. Verify image loading works correctly

## 🚨 Troubleshooting

### Common Issues

#### 1. PostgresTools Not Working
- Check your `postgrestools.jsonc` configuration
- Verify database credentials
- Ensure SSL is enabled
- Try restarting VS Code

#### 2. Image Upload Fails
- Check Supabase Storage bucket permissions
- Verify storage policies are correct
- Check file size limits (default: 50MB)

#### 3. Database Connection Issues
- Verify environment variables
- Check Supabase project status
- Ensure RLS policies are correct

#### 4. Real-time Not Working
- Check if you're using the correct hooks
- Verify Supabase real-time is enabled
- Check browser console for errors

### Getting Help
1. Check Supabase logs in the dashboard
2. Use browser developer tools
3. Check VS Code output for PostgresTools
4. Review the migration script output

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgresTools Extension](https://marketplace.visualstudio.com/items?itemName=postgrestools.postgrestools)
- [Supabase Storage Guide](https://supabase.com/docs/guides/storage)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## ✅ Migration Checklist

- [ ] Supabase project created
- [ ] Environment variables configured
- [ ] Database schema applied
- [ ] Storage bucket created
- [ ] PostgresTools configured
- [ ] Application updated
- [ ] Data migrated
- [ ] Images migrated
- [ ] Testing completed
- [ ] Firebase dependencies removed (optional)

## 🎉 Next Steps

After successful migration:
1. Update your deployment configuration
2. Remove Firebase dependencies (optional)
3. Set up monitoring and backups
4. Consider implementing additional Supabase features (Edge Functions, etc.)

---

**Note**: This migration maintains backward compatibility during the transition. You can run both Firebase and Supabase simultaneously during the migration period.
