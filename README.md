# Dakhli - Private Freelance Income & Expense Tracker

A fully functional, production-ready personal finance application for freelancers with irregular income. Built with Next.js, React, Firebase, and Tailwind CSS.

## Features

✅ **Firebase Backend Integration**
- Real-time data synchronization with Firestore
- Secure authentication with email/password (phone UI)
- Private, user-scoped data with security rules
- Offline support

✅ **Freelancer-Focused Income Tracking**
- Multiple payments per month
- Partial payments and milestones
- Advance payment tracking
- Remaining balance management
- Due tracking with overdue detection

✅ **Smart Expense Management**
- Quick-add categories
- Monthly spending limits with warnings
- Household expense tracking
- Category-based organization

✅ **Dashboard Intelligence**
- Real-time financial calculations
- Monthly income/expense tracking
- Net balance and savings rate
- Financial health status (Safe/Watch/Risk)

✅ **AI Financial Coach**
- Rule-based financial advisor
- Gentle, motivational messaging
- Spending alerts and income suggestions
- Savings encouragement
- Non-judgmental tone

✅ **Savings Goals**
- Multiple goal tracking
- Progress visualization
- Monthly targets
- Life event planning (e.g., baby preparation)

✅ **Dues & Receivables**
- Track money owed to you
- Track money you owe
- Overdue status detection
- Payment reminders

## Prerequisites

- Node.js 18+ installed
- A Firebase project (free tier is sufficient)
- npm or pnpm package manager

## Firebase Setup

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name (e.g., "dakhli-finance")
4. Disable Google Analytics (optional)
5. Click "Create project"

### 2. Enable Authentication

1. In Firebase Console, go to **Build > Authentication**
2. Click "Get started"
3. Click on "Email/Password" provider
4. Enable "Email/Password"
5. Click "Save"

### 3. Create Firestore Database

1. In Firebase Console, go to **Build > Firestore Database**
2. Click "Create database"
3. Select "Start in production mode"
4. Choose a location (e.g., `us-east1`)
5. Click "Enable"

### 4. Deploy Security Rules

1. In Firestore Database, go to "Rules" tab
2. Replace the content with the rules from `firestore.rules` file
3. Click "Publish"

### 5. Get Firebase Configuration

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll down to "Your apps"
3. Click the web icon (`</>`) to add a web app
4. Register app with nickname (e.g., "Dakhli Web")
5. Copy the `firebaseConfig` object

### 6. Configure Environment Variables

1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Edit `.env.local` and fill in your Firebase configuration:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## First Time Setup

1. **Login**: Enter any phone number (e.g., `+254722123456`)
2. **OTP**: Enter any 6-digit code (e.g., `123456`)
3. **Profile Setup**: Fill in your details:
   - Name
   - Hustle/Profession
   - Currency (KES, USD, etc.)
   - Monthly spending limit
4. **Start Using**: You're ready to track your finances!

## Usage Guide

### Adding Income

1. Click "New Income" in the sidebar
2. Enter the total amount
3. Select payment status:
   - **Paid**: Full payment received
   - **Partial**: Partial payment received (enter amount)
   - **Due**: Payment not yet received
4. Enter client name and optional context
5. Click "Save Entry"

### Adding Expenses

**Quick Add (Dashboard):**
1. Click on a category card (Food, Transport, etc.)
2. Enter amount and description
3. Click "Add Expense"

**Full Form:**
1. Click "Expenses" in sidebar
2. Fill in details
3. Save

### Creating Savings Goals

1. Go to "Savings Goals"
2. Click "New Goal"
3. Choose an emoji icon
4. Enter goal title, target amount, and deadline
5. Add funds as you save

### Tracking Dues

1. Go to "Dues" in sidebar
2. View money owed to you and money you owe
3. Mark as paid when received/paid
4. Send reminders to clients

### Understanding Financial Health

The AI Financial Coach analyzes your finances and provides insights:

- **🟢 Safe**: Your finances are in good shape
- **🟡 Watch**: Keep an eye on your spending
- **🔴 Risk**: Action needed - review your finances

The coach considers:
- Expense ratio (spending vs. income)
- Income stability
- Savings rate
- Outstanding receivables
- Runway (months of safety)

## Project Structure

```
dakhli-income-tracking/
├── app/                    # Next.js app router
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── dashboard.tsx     # Main dashboard
│   ├── login-page.tsx    # Authentication
│   ├── income-form.tsx   # Income entry
│   ├── expense-form.tsx  # Expense entry
│   ├── savings-goals.tsx # Savings management
│   ├── dues-list.tsx     # Dues tracking
│   └── ai-coach-widget.tsx # AI financial coach
├── lib/                   # Utilities and services
│   ├── firebase/         # Firebase integration
│   │   ├── config.ts     # Firebase initialization
│   │   ├── auth.ts       # Authentication service
│   │   ├── firestore.ts  # Database operations
│   │   └── types.ts      # TypeScript types
│   ├── store.tsx         # Global state management
│   ├── financial-health.ts # Health calculations
│   ├── ai-coach.ts       # AI coach logic
│   └── utils.ts          # Helper functions
├── firestore.rules        # Firestore security rules
└── .env.local            # Environment variables (create this)
```

## Technology Stack

- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19
- **Styling**: Tailwind CSS 4
- **Components**: shadcn/ui
- **Animations**: Framer Motion
- **Backend**: Firebase (Firestore + Authentication)
- **Language**: TypeScript
- **State Management**: React Context + Firebase listeners

## Security

- All data is private and user-scoped
- Firestore security rules prevent unauthorized access
- Authentication required for all operations
- Phone-to-email conversion for seamless UX

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- Google Cloud Run
- Self-hosted

## Troubleshooting

### "Firebase not initialized" error
- Ensure `.env.local` file exists and has correct values
- Restart the development server after adding environment variables

### "Permission denied" in Firestore
- Check that security rules are deployed
- Verify user is authenticated
- Ensure user ID matches the document path

### Data not syncing
- Check browser console for errors
- Verify Firebase configuration
- Ensure internet connection

## Support

For issues or questions:
1. Check the Firebase Console for errors
2. Review browser console logs
3. Verify environment variables are set correctly

## License

Private use only. Not for redistribution.

---

Built with ❤️ for freelancers managing irregular income.
