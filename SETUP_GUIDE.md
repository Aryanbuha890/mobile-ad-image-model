# 🚀 Poster Studio - Complete Setup Guide

## System Overview

Your Poster Studio now includes:
- ✅ **Authentication System** - Signup/Login with single-session enforcement
- ✅ **User Profiles** - Track credits, manage business details
- ✅ **30-Photo Credit System** - Users can generate/download max 30 posters
- ✅ **Admin Panel** - Manage users, credits, and send notifications
- ✅ **Supabase Integration** - Secure backend with real-time updates

---

## 📋 Step 1: Supabase Database Setup

Your Supabase credentials are already configured in `.env`. Now you need to create the database schema.

### Create Tables and Policies:

1. Go to **Supabase Dashboard** → Your Project → **SQL Editor**
2. Click **New Query** and paste the SQL schema from below
3. Click **Run**

```sql
-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  shopName TEXT,
  phone TEXT,
  instagram TEXT,
  address TEXT,
  creditsUsed INT DEFAULT 0,
  creditLimit INT DEFAULT 30,
  lastLogin TIMESTAMP WITH TIME ZONE,
  sessionToken TEXT UNIQUE,
  isActive BOOLEAN DEFAULT TRUE,
  isAdmin BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT,
  message TEXT,
  type TEXT DEFAULT 'info',
  read BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create credits history table
CREATE TABLE IF NOT EXISTS creditHistory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID REFERENCES profiles(id) ON DELETE CASCADE,
  changeAmount INT,
  reason TEXT,
  adminId UUID REFERENCES profiles(id) ON DELETE SET NULL,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE creditHistory ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON profiles
FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON profiles
FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND isAdmin = TRUE)
);

CREATE POLICY "Admins can update any profile" ON profiles
FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND isAdmin = TRUE)
);

-- Create RLS Policies for notifications
CREATE POLICY "Users can view their own notifications" ON notifications
FOR SELECT USING (userId = auth.uid());

CREATE POLICY "Admins can create notifications" ON notifications
FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND isAdmin = TRUE)
);

-- Create RLS Policies for creditHistory
CREATE POLICY "Users can view their own credit history" ON creditHistory
FOR SELECT USING (userId = auth.uid());

CREATE POLICY "Admins can view all credit history" ON creditHistory
FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND isAdmin = TRUE)
);
```

---

## 👤 Step 2: Create Admin User

After the schema is created, you need to make your first user an admin.

1. **Start the app and signup**:
   ```bash
   npm run dev
   ```
   - Visit `http://localhost:3000`
   - Click "Create Account"
   - Enter your email, password, and shop name
   - Complete signup

2. **Make yourself admin in Supabase**:
   - Go to **Supabase Dashboard** → **SQL Editor**
   - Run this query (replace with your email):
   ```sql
   UPDATE profiles 
   SET isAdmin = TRUE 
   WHERE email = 'your.email@example.com';
   ```

3. **Refresh the app** - You'll now see the Admin tab

---

## 🎮 User Interface Guide

### For Users:
1. **Signup/Login** - Only one active session per user (for security)
2. **Studio Tab** - Create posters (deducts 1 credit per download)
3. **Profile Tab** - View credit balance, manage shop details
4. **Notifications** - Real-time alerts about credit usage

### For Admins:
1. **Admin Tab** with 3 sections:
   - **Users** - View all users, toggle active/inactive status
   - **Credits** - Add or remove credits, log reason
   - **Notifications** - Send messages to users about limits

---

## 🔐 Security Features

✅ **Single Session Enforcement** - Users logged in from one device only
✅ **Credit Limits** - Each user allocated max 30 photos
✅ **Auto Notifications** - Warnings when credits run low
✅ **Row-Level Security** - Users can only see their own data
✅ **Admin Controls** - Only admins can manage credits/users
✅ **Session Tokens** - Prevents password sharing

---

## 📝 File Structure

```
src/
├── Root.tsx                    # Main routing & auth wrapper
├── App.tsx                     # Poster Studio (main feature)
├── contexts/
│   └── AuthContext.tsx         # Auth state management
├── pages/
│   ├── AuthPage.tsx           # Signup/Login page
│   ├── UserProfile.tsx        # User profile & notifications
│   └── AdminPanel.tsx         # Admin dashboard
├── components/
│   └── CreditGuard.tsx        # Modal blocking if no credits
├── lib/
│   └── supabase.ts            # Supabase client & schema
└── .env                       # Supabase credentials
```

---

## 🚀 Running the App

### Development:
```bash
npm run dev
```
Opens at `http://localhost:3000`

### Production Build:
```bash
npm run build
npm run preview
```

---

## 🔧 Troubleshooting

### Users can't login after signup?
- Check if profile was created in Supabase
- Verify RLS policies are enabled
- Check browser console for errors

### Credits not deducting?
- Verify `useCredit()` is called in download function
- Check creditHistory table has entries
- Review Supabase logs for RLS errors

### Admin features not showing?
- Verify `isAdmin = TRUE` in profiles table
- Refresh page after update
- Check browser cache

---

## 📞 Support Reference

| Issue | Solution |
|-------|----------|
| Frozen UI on gallery load | Already fixed - using progressive image loading |
| Session conflicts | Single session enforced automatically |
| Credit system not working | Verify Supabase tables exist |
| Admin panel missing | Check isAdmin flag in profiles table |

---

## 🎯 Next Steps

1. ✅ Setup Supabase schema (this doc Step 1)
2. ✅ Create admin user (this doc Step 2)
3. ✅ Start the app
4. ✅ Test signup, login, credit system
5. ✅ Go to Admin panel and test credit management
6. ✅ Send notifications to test users

You're all set! 🎉
