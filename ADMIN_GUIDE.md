# Admin Quick Reference

## 🎯 Key Features Overview

### User Management
| Feature | How It Works |
|---------|-------------|
| **Signup** | Users create account with shop name |
| **Single Session** | Only 1 login at a time (prevents credential sharing) |
| **Deactivate User** | Toggle user status in Admin > Users tab |
| **View Details** | Click user to expand and see phone, address, etc. |

### Credit System
| Feature | How It Works |
|---------|-------------|
| **Default Limit** | Each new user gets 30 credits |
| **Cost** | 1 credit = 1 poster download |
| **Add Credits** | Admin > Credits > Enter positive number |
| **Remove Credits** | Admin > Credits > Enter negative number |
| **Auto Notification** | User alerted when credits <= 5 |
| **Block at 0** | No downloads allowed when credits = 0 |

### Notifications
- Send custom messages to users
- Appears in user's notification panel (real-time)
- Types: info, warning, success
- Users see in Profile > Notifications section

---

## 🔐 Security Notes

✅ **Session Security**
- Each login generates unique session token
- Prevents concurrent logins (prevents sharing credentials)
- Auto-logout after 24+ hours of last login

✅ **Data Privacy**
- Users only see their own data
- Admins can see all user data
- No user-to-user visibility

✅ **Credit Safety**
- Changes logged in creditHistory table
- Each change shows admin who made it
- Full audit trail available

---

## 📊 What's Tracked

### For Each User:
- Email, Shop Name, Phone, Instagram, Address
- Credits Used / Credit Limit
- Last Login Time
- Account Status (Active/Inactive)
- Creation Date

### Credit History:
- What changed (amount: +10, -5, etc.)
- Reason (Refund, Promotion, etc.)
- Which admin made the change
- When it was changed

### Notifications:
- What was sent
- When it was sent
- Read status

---

## 🎮 Common Admin Tasks

### Task: Block a user spamming the app
1. Go to **Admin > Users**
2. Find user in list
3. Click to expand
4. Click **Deactivate**
5. User can no longer access any features

### Task: User ran out of credits
1. Go to **Admin > Credits**
2. Select user from dropdown
3. Enter amount (e.g., `10`)
4. Add reason (e.g., "Refund - billing issue")
5. Click **Update Credits**
6. (Optional) Send them a notification

### Task: Notify all users about low credits
1. Go to **Admin > Notifications**
2. Select each user
3. Send message like: "Your credits are running low. Contact us to purchase more."
4. Message appears immediately in their notification panel

### Task: Check credit usage for a user
1. Go to **Admin > Users**
2. Find user in list
3. See "X/30" credit badge instantly
4. Click to expand for more details

---

## ⚡ Quick Setup After Deployment

```bash
# 1. Run app
npm run dev

# 2. Visit http://localhost:3000
# 3. Sign up with your email
# 4. Run this in Supabase SQL:
UPDATE profiles SET isAdmin = TRUE WHERE email = 'your.email@example.com';

# 5. Refresh page - Admin tab now visible
```

---

## 🚨 Common Issues & Fixes

### Users seeing "Already logged in" error
**This is intentional!** Users can only be logged in once. They must:
- Logout from current device first, OR
- Wait 24 hours for session to auto-expire, OR
- Contact admin to manually reset

### Credits not updating in real-time
- Refresh the Admin panel
- Credits update immediately after change
- User sees notification automatically

### User can't download (frozen at limit)
- Check Admin > Users for their credit count
- If 0/30, add credits or they'll see "No credits" message
- Message tells them to contact admin

### Notification not showing
- Refresh user's Profile tab
- Notifications appear in right sidebar
- System pushes them real-time

---

## 📞 System Limits

- Max 30 credits per user (default)
- Can increase to unlimited if needed
- Single session enforced for all users
- Notifications stored indefinitely

---

## 🎯 Pro Tips

1. **Before launching**: Create test user and test all flows
2. **User onboarding**: Send welcome notification explaining credits
3. **Low credits**: Auto-send warning notifications at 5 credits left
4. **Refunds**: Always log reason (for audit trail)
5. **Monitoring**: Check creditHistory regularly if high churn

---

**System built with Supabase. All data is encrypted and Row-Level Secured.**
