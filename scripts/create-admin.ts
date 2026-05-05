
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import * as fs from 'fs';
import * as path from 'path';

// Manual Env Parsing
const envPath = path.join(process.cwd(), '.env.local');
const env: any = {};

if (fs.existsSync(envPath)) {
    const file = fs.readFileSync(envPath, 'utf8');
    file.split('\n').forEach(line => {
        const parts = line.split('=');
        if (parts.length >= 2) {
            const key = parts[0].trim();
            const val = parts.slice(1).join('=').trim();
            // Remove quotes if present
            env[key] = val.replace(/^["'](.*)["']$/, '$1');
        }
    });
} else {
    console.warn("Could not find .env.local at", envPath);
}

const firebaseConfig = {
    apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Initialize
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const email = "abdifatahmohamudabdi1@gmail.com";
const password = "KAariye!@#123";

async function createAdmin() {
    console.log(`Creating admin user: ${email}...`);

    try {
        let user;
        try {
            const cred = await createUserWithEmailAndPassword(auth, email, password);
            user = cred.user;
            console.log("Details: Created new auth user.");
        } catch (e: any) {
            if (e.code === 'auth/email-already-in-use') {
                console.log("Details: User exists in Auth. Updating Firestore profile...");
                // Note: We can't sign in if the password provided is wrong, 
                // but we can still try to update Firestore if we had the UID.
                // However, without signing in, we don't have the UID easily in this script 
                // unless we find another way.
                // Let's try to sign in with the provided password first.
                try {
                    const cred = await signInWithEmailAndPassword(auth, email, password);
                    user = cred.user;
                } catch (signInErr: any) {
                    console.error("Details: Could not sign in. Error:", signInErr.code);
                    console.log("Attempting to find UID via another method is not possible without Admin SDK.");
                    console.log("Recommendation: Delete the user from Firebase Console and run this again, or ensure the password matches.");
                    throw signInErr;
                }
            } else {
                throw e;
            }
        }

        if (user) {
            console.log(`User UID: ${user.uid}`);
            console.log("Setting admin profile in root and legacy locations...");

            const profileData = {
                name: "Abdifatah Mohamud Abdi",
                email: user.email,
                role: "super_admin",
                subscriptionStatus: "active",
                subscriptionPlan: "pro",
                isSubscribed: true,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                lastLogin: serverTimestamp(),
                currency: "USD",
                profession: "Administrator",
                hustle: "Administrator",
                spendingLimit: 100000,
                budgetConfig: {
                    needs: 50,
                    savings: 30,
                    lifestyle: 20
                }
            };

            // Update Root Document (Current)
            await setDoc(doc(db, "users", user.uid), profileData);

            // Update Legacy Document (Backward Compatibility)
            await setDoc(doc(db, "users", user.uid, "profile", "data"), profileData);

            console.log("\nSUCCESS: Admin Account Configured.");
            console.log(`Email: ${email}`);
            console.log(`Password: ${password}`);
            console.log(`Role: super_admin`);
        }

    } catch (error) {
        console.error("FAILED:", error);
        process.exit(1);
    }
}

createAdmin()
    .then(() => {
        // Wait a bit for firestore socket to flush?
        setTimeout(() => process.exit(0), 2000);
    });
