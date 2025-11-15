# 🔑 How to Get Your Supabase API Keys

## 📍 **Step-by-Step Instructions**

### 1. **Go to Your Supabase Dashboard**
- Visit: https://supabase.com/dashboard/project/jgsqjiesdgnqkxpnfsyr
- Make sure you're logged in

### 2. **Navigate to API Settings**
- Click on **"Settings"** (gear icon) in the left sidebar
- Click on **"API"** in the settings menu

### 3. **Copy Your Keys**
You'll see three important values:

#### **Project URL** ✅ (You already have this)
```
https://jgsqjiesdgnqkxpnfsyr.supabase.co
```

#### **Anon Key** (Copy this one)
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impnc3FqaWVzZGducWt4cG5mc3lyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI1NDQ4MDAsImV4cCI6MjA0ODExMDgwMH0.XXXXXXXXXXXX
```
*(This will be a long string starting with `eyJ`)*

#### **Service Role Key** (Copy this one too)
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impnc3FqaWVzZGducWt4cG5mc3lyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczMjU0NDgwMCwiZXhwIjoyMDQ4MTEwODAwfQ.XXXXXXXXXXXX
```
*(This will also be a long string starting with `eyJ`)*

### 4. **Create .env.local File**
Create a file named `.env.local` in your project root with:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://jgsqjiesdgnqkxpnfsyr.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=PASTE_YOUR_ANON_KEY_HERE
SUPABASE_SERVICE_ROLE_KEY=PASTE_YOUR_SERVICE_ROLE_KEY_HERE

# Database Connection (for PostgresTools extension)
SUPABASE_DB_HOST=db.jgsqjiesdgnqkxpnfsyr.supabase.co
SUPABASE_DB_PORT=5432
SUPABASE_DB_NAME=postgres
SUPABASE_DB_USER=postgres
SUPABASE_DB_PASSWORD=Pooipoipi09)(

# Firebase Configuration (for migration - optional)
NEXT_PUBLIC_FIREBASE_PROJECT_ID=classifiedly-d1bux
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyBYzie4rtDpi2-K4nImsGwh2vPyWU0A7Bc
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=classifiedly-d1bux.firebaseapp.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=20612644738
NEXT_PUBLIC_FIREBASE_APP_ID=1:20612644738:web:70567bff0497ff53fd199b
```

### 5. **Replace the Placeholders**
- Replace `PASTE_YOUR_ANON_KEY_HERE` with your actual anon key
- Replace `PASTE_YOUR_SERVICE_ROLE_KEY_HERE` with your actual service role key

### 6. **Restart the Server**
```bash
# Stop the current server (Ctrl+C in terminal)
# Then restart:
npm run dev
```

## 🧪 **Test Your Setup**

After creating the `.env.local` file:

1. **Visit**: `http://localhost:9002/test-supabase`
2. **Click**: "Run Connection Tests"
3. **Check**: All tests should pass ✅

## 🎯 **Expected Results**

✅ **No more warning messages**
✅ **Test page shows "Connected" status**
✅ **Chat functionality works**
✅ **Real-time messaging works**

---

**The warning will disappear once you add the correct API keys to your .env.local file!**
