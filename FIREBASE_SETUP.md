# Firebase Setup Instructions for AdtU Feedback System

Follow these simple steps to enable cloud storage for your feedback system.

## Step 1: Create Firebase Project (5 minutes)

1. Go to **[Firebase Console](https://console.firebase.google.com/)**
2. Click **"Add Project"** or **"Create a project"**
3. Enter project name: `adtu-feedback` (or any name you prefer)
4. **Disable Google Analytics** (toggle off - not needed for this project)
5. Click **"Create Project"**
6. Wait for setup to complete, then click **"Continue"**

---

## Step 2: Enable Firestore Database

1. In the left sidebar, click **"Firestore Database"**
2. Click **"Create database"** button
3. **Select mode**: Choose **"Start in test mode"** (for now)
   - This allows read/write access for testing
   - We'll secure it later if needed
4. **Select location**: Choose **"asia-south1 (Mumbai)"** 
   - Closest to Assam for better performance
5. Click **"Enable"**
6. Wait for database creation (takes ~30 seconds)

---

## Step 3: Get Firebase Configuration

1. Click the **gear icon** ⚙️ next to "Project Overview" → Select **"Project settings"**
2. Scroll down to **"Your apps"** section
3. Click the **web icon** `</>` (looks like code brackets)
4. **Register app**:
   - App nickname: `AdtU Feedback Web`
   - **Don't** check "Firebase Hosting" (not needed)
   - Click **"Register app"**
5. **Copy the config object**:
   ```javascript
   const firebaseConfig = {
       apiKey: "AIza...",
       authDomain: "adtu-feedback.firebaseapp.com",
       projectId: "adtu-feedback",
       storageBucket: "adtu-feedback.appspot.com",
       messagingSenderId: "123456789",
       appId: "1:123456789:web:abc123"
   };
   ```
6. Click **"Continue to console"**

---

## Step 4: Update firebase-config.js

1. Open `firebase-config.js` in your project folder
2. **Replace** the placeholder values with your actual config:

```javascript
// Firebase Configuration
const firebaseConfig = {
    apiKey: "YOUR_ACTUAL_API_KEY",           // Paste from Firebase
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

console.log('Firebase initialized successfully');
```

3. **Save the file**

---

## Step 5: Set Security Rules (Important!)

1. In Firebase Console, go to **"Firestore Database"**
2. Click the **"Rules"** tab
3. **Replace** the existing rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /feedback/{document} {
      // Allow anyone to read and write (for anonymous feedback)
      allow read, write: if true;
    }
  }
}
```

4. Click **"Publish"**

> **Note**: These rules allow anyone to submit and view feedback. For production, you might want to add rate limiting or admin authentication.

---

## Step 6: Test Locally

1. Open `index.html` in your browser
2. **Open Developer Console** (F12 or Ctrl+Shift+I)
3. Look for: `✅ Firebase initialized successfully`
4. Submit a test feedback
5. Check console for: `✅ Feedback saved to Firebase with ID: ...`
6. **Verify in Firebase Console**:
   - Go to Firestore Database
   - You should see a `feedback` collection with your test data

---

## Step 7: Deploy to Vercel

1. Push your code to GitHub (including `firebase-config.js`)
2. Deploy to Vercel as usual
3. Test from deployed URL
4. Submit feedback from one device
5. Open admin dashboard from another device
6. **Verify** feedback is visible on both devices ✅

---

## Troubleshooting

### "Firebase is not defined"
- Make sure `firebase-config.js` is loaded **before** `app.js`
- Check browser console for script loading errors
- Verify Firebase SDK scripts are loading from CDN

### "Permission denied" errors
- Check Firestore security rules are set correctly
- Make sure you published the rules

### Data not syncing
- Check browser console for errors
- Verify Firebase config is correct
- Make sure you have internet connection

### Still using localStorage
- Console will show: `⚠️ Using localStorage (offline mode)`
- This means Firebase didn't initialize
- Check `firebase-config.js` for errors

---

## What You Get

✅ **Centralized Storage**: All feedback in one cloud database  
✅ **Real-Time Updates**: Admin dashboard updates automatically  
✅ **Multi-Device Access**: View from any device  
✅ **Automatic Backup**: Data stored in Google's cloud  
✅ **Free Forever**: Well within free tier limits  
✅ **Offline Fallback**: Still works with localStorage if Firebase fails  

---

## Free Tier Limits

**Firebase Spark Plan (Free)**:
- 50,000 document reads per day
- 20,000 document writes per day
- 1 GB storage
- 10 GB/month bandwidth

**Your Usage** (estimated):
- ~50 feedback submissions per day = 50 writes
- ~500 admin dashboard views per day = 500 reads
- **Total cost: $0/month** ✅

---

## Security Notes

Current setup allows **anonymous access** for:
- ✅ Students to submit feedback anonymously
- ✅ Anyone to view feedback in admin dashboard

**For production**, consider:
- Adding admin authentication
- Rate limiting to prevent spam
- Captcha for form submission
- IP-based restrictions

---

Need help? Check the browser console for detailed error messages!
