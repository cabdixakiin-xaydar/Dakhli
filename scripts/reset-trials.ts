import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, collectionGroup, getDocs, query, writeBatch, serverTimestamp } from 'firebase/firestore';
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

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const email = "abdifatahmohamudabdi1@gmail.com";
const password = "Admin@2026";

export const resetAllTrials = async () => {
    try {
        console.log(`Authenticating as ${email}...`);
        await signInWithEmailAndPassword(auth, email, password);
        console.log("Auth success. Starting Global Trial Reset...");

        const q = query(collectionGroup(db, 'profile'));
        const querySnapshot = await getDocs(q);

        const batch = writeBatch(db);
        let count = 0;
        const now = new Date();
        const trialEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000); // 14 days from now

        querySnapshot.docs.forEach(doc => {
            const data = doc.data();
            const isPaid = data.subscriptionStatus === 'paid' && data.plan === 'pro';
            const isAdmin = data.role === 'admin' || data.role === 'super_admin';

            if (!isPaid && !isAdmin) {
                batch.update(doc.ref, {
                    subscriptionStatus: 'trial',
                    trialStartDate: now.toISOString(),
                    trialEndDate: trialEnd.toISOString(),
                    trialFeedbackCompleted: false,
                    updatedAt: serverTimestamp()
                });
                count++;
            }
        });

        if (count > 0) {
            await batch.commit();
        }

        console.log(`Global Trial Reset: Updated ${count} users.`);
        console.log("Migration Complete.");
    } catch (error) {
        console.error("Error resetting trials:", error);
    }
}

resetAllTrials()
    .then(() => setTimeout(() => process.exit(0), 2000));
