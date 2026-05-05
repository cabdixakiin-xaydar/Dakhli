# Dakhli Finance Tracker - Quick Setup Guide

## Step 1: Install Dependencies

Already done! Firebase has been installed.

## Step 2: Set Up Firebase

You need to create a Firebase project and configure it. Follow these steps:

### A. Create Firebase Project
1. Go to https://console.firebase.google.com/
2. Click "Add project"
3. Name it "dakhli-finance" (or your preferred name)
4. Disable Google Analytics (optional)
5. Click "Create project"

### B. Enable Authentication
1. In Firebase Console → Build → Authentication
2. Click "Get started"
3. Enable "Email/Password" provider
4. Click "Save"

### C. Create Firestore Database
1. In Firebase Console → Build → Firestore Database
2. Click "Create database"
3. Choose "Start in production mode"
4. Select a location close to you
5. Click "Enable"

### D. Deploy Security Rules
1. In Firestore → Rules tab
2. Copy content from `firestore.rules` file in this project
3. Paste and click "Publish"

### E. Get Your Configuration
1. Firebase Console → Project Settings (gear icon)
2. Scroll to "Your apps"
3. Click web icon `</>` to add web app
4. Register app (name: "Dakhli Web")
5. Copy the firebaseConfig values

## Step 3: Configure Environment Variables

1. Copy the example file:
   ```
   cp .env.local.example .env.local
   ```

2. Edit `.env.local` and add your Firebase config values from Step 2E

3. Save the file

## Step 4: Run the Application

```bash
npm run dev
```

Open http://localhost:3000

## Step 5: First Registration and Login

1. Go to http://localhost:3000/auth/login
2. If you don't have an account yet, click **"Register your account"** or go directly to http://localhost:3000/auth/register
3. Fill in your profile:
   - Full Name: Your name
   - Email: Your email address
   - Profession: e.g., Freelancer, Developer
   - Password: Choose a strong password
4. Click **"Create Account"**
5. You will be redirected to the Dashboard.

## Step 6: Admin Access

To access the admin features (/admin), your user account must have the `role` property set to `admin` or `super_admin` in Firestore.

**Tip:** For the specific email `abdifatahmohamudabdi1@gmail.com`, the system is now configured to automatically promote you to `super_admin` the next time you successfully log in.

## You're Ready!

The app is now connected to Firebase and ready to use. All your data will be:
- ✅ Saved to Firestore
- ✅ Synced in real-time
- ✅ Private and secure
- ✅ Available offline

## Need Help?

Check the full README.md for detailed documentation.

## Quick Test Checklist

After setup, test these features:
- [ ] Register new account with email
- [ ] Login with email and password
- [ ] Add an income entry
- [ ] Add an expense (use Quick Add)
- [ ] Create a savings goal
- [ ] Check AI Financial Coach messages
- [ ] Access Admin Dashboard (if admin)
- [ ] Refresh page - data should persist
