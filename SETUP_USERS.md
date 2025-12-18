# User Setup Guide

## Creating Initial Users

To set up the first admin and officer users, you have two options:

### Option 1: Using the Registration Form
1. Go to `login.html`
2. Click "Register" 
3. Create your first user account
4. Manually edit the user's role in the database (see below)

### Option 2: Direct Database Setup

#### Using Firebase Firestore:
1. Go to Firebase Console → Firestore Database
2. Create a collection called `users`
3. Add a document with these fields:
   - `username`: "admin" (or your desired username)
   - `password`: "yourpassword" (in production, use proper hashing!)
   - `role`: "admin" (or "officer" for officers, "user" for regular users)
   - `points`: 0

#### Using LocalStorage (Fallback):
1. Open browser console (F12)
2. Run this code to create an admin user:

```javascript
const users = JSON.parse(localStorage.getItem('wosb-users') || '{}');
users['admin'] = {
    password: 'admin123',
    role: 'admin',
    points: 0
};
localStorage.setItem('wosb-users', JSON.stringify(users));
```

## User Roles

- **user**: Regular users who can submit donations
- **officer**: Can approve donations, add materials, and adjust points
- **admin**: All officer permissions plus access to point transaction logs

## Security Notes

⚠️ **Important**: The current implementation uses plain text passwords for simplicity. In production, you should:
- Use Firebase Authentication
- Hash passwords properly
- Implement proper security rules in Firestore
- Use HTTPS

## Testing the System

1. Create an admin user (see above)
2. Login as admin
3. Go to Officer Panel → Add some materials
4. Create a regular user account
5. Login as regular user → Submit a donation
6. Login as admin → Approve the donation
7. Check Admin Logs to see the transaction

