# Firebase Setup Guide

This guide will help you set up Firebase Firestore to store fort attack data in a database.

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create a project"**
3. Enter a project name (e.g., "wosb-map")
4. Follow the setup wizard:
   - Disable Google Analytics (optional, you can enable it later)
   - Click **"Create project"**
5. Wait for the project to be created, then click **"Continue"**

## Step 2: Enable Firestore Database

1. In your Firebase project, click on **"Firestore Database"** in the left sidebar
2. Click **"Create database"**
3. Choose **"Start in test mode"** (for development)
   - ⚠️ **Important**: Test mode allows anyone to read/write. For production, set up security rules.
4. Select a location for your database (choose the closest to your users)
5. Click **"Enable"**

## Step 3: Get Your Firebase Configuration

1. In Firebase Console, click the gear icon ⚙️ next to "Project Overview"
2. Select **"Project settings"**
3. Scroll down to the **"Your apps"** section
4. Click the **</>** (web) icon to add a web app
5. Register your app:
   - Enter an app nickname (e.g., "WoSB Map")
   - You don't need Firebase Hosting for this
   - Click **"Register app"**
6. Copy the `firebaseConfig` object that appears

## Step 4: Configure Your App

1. Open `firebase-config.js` in your project
2. Replace the placeholder values with your Firebase configuration:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY_HERE",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

3. Save the file

## Step 5: Set Up Security Rules (Important!)

1. In Firebase Console, go to **Firestore Database** → **Rules**
2. Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write access to fortAttacks collection
    match /fortAttacks/{document=**} {
      allow read, write: if true; // For development - allows anyone
    }
    
    // For production, use authentication:
    // match /fortAttacks/{document=**} {
    //   allow read: if true;
    //   allow write: if request.auth != null;
    // }
  }
}
```

3. Click **"Publish"**

⚠️ **Security Note**: The rules above allow anyone to read/write. For production:
- Enable Firebase Authentication
- Update rules to require authentication
- Or implement custom validation

## Step 6: Test Your Setup

1. Open `index.html` in your browser
2. Open the browser console (F12)
3. You should see: `✓ Connected to Firestore database`
4. Click on a fort and try recording an attack
5. Check Firebase Console → Firestore Database to see your data

## Troubleshooting

### "Firebase SDK not loaded" error
- Make sure the Firebase scripts are loaded in `index.html`
- Check your internet connection
- Verify the Firebase CDN URLs are correct

### "Permission denied" error
- Check your Firestore security rules
- Make sure rules are published
- Verify you're using the correct project

### Data not appearing
- Check browser console for errors
- Verify Firebase configuration is correct
- Check Firestore Database in Firebase Console
- Make sure the collection name is `fortAttacks`

### Still using localStorage
- Check browser console for initialization messages
- Verify `firebase-config.js` has correct values
- Make sure Firebase scripts load before your custom scripts

## Production Considerations

1. **Security Rules**: Update Firestore rules to require authentication
2. **Authentication**: Consider adding Firebase Authentication
3. **Quotas**: Monitor Firebase usage (free tier has limits)
4. **Backup**: Regularly export your Firestore data
5. **Indexes**: Create indexes for complex queries if needed

## Alternative: Use Supabase

If you prefer not to use Firebase, you can use Supabase (PostgreSQL-based):

1. Sign up at [supabase.com](https://supabase.com)
2. Create a new project
3. Create a table for `fort_attacks`
4. Update `data-manager.js` to use Supabase client instead

## Need Help?

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- Check browser console for error messages

