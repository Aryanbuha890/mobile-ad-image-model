# 🚀 Quick Admin Setup - 5 Minutes

## Step 1: Run SQL Schema in Supabase (2 minutes)

1. Go to: https://supabase.com/dashboard/projects
2. Select your project: **njspudxmozfzzumvdnnh**
3. Click **SQL Editor** (left sidebar)
4. Click **New Query**
5. Paste this entire SQL block:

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

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT,
  message TEXT,
  type TEXT DEFAULT 'info',
  read BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS creditHistory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID REFERENCES profiles(id) ON DELETE CASCADE,
  changeAmount INT,
  reason TEXT,
  adminId UUID REFERENCES profiles(id) ON DELETE SET NULL,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE creditHistory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can create their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND isAdmin = TRUE));
CREATE POLICY "Admins can update any profile" ON profiles FOR UPDATE USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND isAdmin = TRUE));

CREATE POLICY "Users can view their own notifications" ON notifications FOR SELECT USING (userId = auth.uid());
CREATE POLICY "Admins can create notifications" ON notifications FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND isAdmin = TRUE));

CREATE POLICY "Users can view their own credit history" ON creditHistory FOR SELECT USING (userId = auth.uid());
CREATE POLICY "Admins can view all credit history" ON creditHistory FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND isAdmin = TRUE));
```

6. Click **RUN** button (bottom right)
7. Wait for "All queries executed" message ✓

---

## Step 2: Create Admin Account (1 minute)

### Use Your Own Admin Credentials:
```
Email:     your-real-email@gmail.com
Password:  your-strong-password
Shop Name: your-shop-name
```

1. Go to: **http://localhost:3001**
2. Click **"Don't have an account? Sign up"**
3. Fill in:
  - Email: `your-real-email@gmail.com`
  - Password: `your-strong-password`
  - Shop Name: `your-shop-name`
4. Click **Create Account**
5. You'll be logged in automatically ✓

---

## Step 3: Make Yourself Admin (2 minutes)

1. Go to: https://supabase.com/dashboard/projects
2. Select your project
3. Click **SQL Editor** → **New Query**
4. Paste:

```sql
UPDATE profiles 
SET isAdmin = TRUE 
WHERE email = 'your-real-email@gmail.com';
```

5. Click **RUN** ✓
6. Go back to **http://localhost:3001**
7. **Refresh the page** (F5)
8. You'll now see **Admin** tab appear ✓

---

## ✅ You're Done!

Now you can:
- ✅ Create users via signup
- ✅ Manage all users in Admin panel
- ✅ Add/remove credits
- ✅ Send notifications
- ✅ Block/unlock accounts

---

## 🧪 Quick Test

1. In Admin > Users tab, you'll see your own account
2. Go to Admin > Credits:
   - Select your name
   - Enter amount: `10`
   - Reason: `Admin bonus`
   - Click Update
3. See your credit limit become 40 ✓

Let me know when you complete this! 🎉
