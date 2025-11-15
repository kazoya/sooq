# 🔧 Environment Setup - URGENT FIX NEEDED

## ❌ Current Error
```
Error: supabaseUrl is required.
```

This means your environment variables are missing!

## 🚀 IMMEDIATE SOLUTION

### Step 1: Create Environment File
Create a file named `.env.local` in your project root (same level as `package.json`) with this content:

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

### Step 2: Get Your Supabase Credentials

1. **Go to [supabase.com/dashboard](https://supabase.com/dashboard)**
2. **Create a new project** (if you don't have one)
3. **Go to Settings → API**
4. **Copy your credentials:**
   - **Project URL** → Replace `https://your-project-ref.supabase.co`
   - **Anon Key** → Replace `your_anon_key_here`
   - **Service Role Key** → Replace `your_service_role_key_here`

### Step 3: Update the .env.local file
Replace the placeholder values with your actual Supabase credentials.

### Step 4: Restart the Server
```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

## 🧪 Test Your Setup

After setting up the environment variables:

1. **Visit**: `http://localhost:9002/test-supabase`
2. **Click**: "Run Connection Tests"
3. **Check**: All tests should pass ✅

## 🚨 If You Don't Have Supabase Yet

### Quick Supabase Setup:

1. **Sign up** at [supabase.com](https://supabase.com)
2. **Create new project**:
   - Name: `sooq-classifieds`
   - Database Password: (choose a strong password)
   - Region: (choose closest to you)
3. **Wait for project to be ready** (2-3 minutes)
4. **Get credentials** from Settings → API
5. **Update your .env.local file**

## 🔍 Alternative: Use Demo Credentials (Temporary)

If you want to test immediately, you can use these demo values (won't work for real data):

```env
NEXT_PUBLIC_SUPABASE_URL=https://demo.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=demo_key
SUPABASE_SERVICE_ROLE_KEY=demo_service_key
```

**Note**: This will only fix the error but won't work for real functionality.

## ✅ Expected Result

After setting up the environment variables correctly:
- ✅ No more "supabaseUrl is required" error
- ✅ Test page shows connection status
- ✅ Chat functionality works
- ✅ Real-time messaging works

---

**The error will disappear once you add the correct Supabase credentials to your .env.local file!**
