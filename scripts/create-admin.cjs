
const { initializeApp } = require('firebase/app');
const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } = require('firebase/auth');
const { getFirestore, doc, setDoc, serverTimestamp, Timestamp } = require('firebase/firestore');
const fs = require('fs');
const path = require('path');

// Manual Env Parsing
const envPath = path.join(process.cwd(), '.env.local');
const env = {};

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
const password = "KAariye!@#123";

async function createAdmin() {
    console.log(`Creating admin user: ${email}...`);

    try {
        let user;
        try {
            const cred = await createUserWithEmailAndPassword(auth, email, password);
            user = cred.user;
            console.log("Details: Created new auth user.");
        } catch (e) {
            if (e.code === 'auth/email-already-in-use') {
                console.log("Details: User exists in Auth. Updating Firestore profile...");
                try {
                    const cred = await signInWithEmailAndPassword(auth, email, password);
                    user = cred.user;
                } catch (signInErr) {
                    console.error("Details: Could not sign in. Error:", signInErr.code);
                    throw signInErr;
                }
            } else {
                throw e;
            }
        }

        if (user) {
            console.log(`User UID: ${user.uid}`);

            const trialEnd = new Date();
            trialEnd.setDate(trialEnd.getDate() + 365); // Give admin a long "trial" just in case

            const profileData = {
                userId: user.uid,
                name: "Abdifatah Mohamud Abdi",
                email: user.email,
                role: "super_admin",
                subscriptionStatus: "active",
                subscriptionPlan: "pro",
                isSubscribed: true,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                lastLogin: serverTimestamp(),
                trialStart: serverTimestamp(),
                trialEnd: Timestamp.fromDate(trialEnd),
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

            await setDoc(doc(db, "users", user.uid), profileData);
            await setDoc(doc(db, "users", user.uid, "profile", "data"), profileData);

            // Update Authorizations Collection (Required by security rules)
            await setDoc(doc(db, "admins", user.uid), {
                email: user.email,
                grantedAt: serverTimestamp(),
                level: "super_admin"
            });

            console.log("\nSUCCESS: Admin Account Configured.");
            console.log(`Email: ${email}`);
            console.log(`Role: super_admin`);
            console.log(`UID: ${user.uid}`);
        }
    } catch (error) {
        console.error("FAILED:", error);
        process.exit(1);
    }
}

createAdmin().then(() => {
    setTimeout(() => process.exit(0), 2000);
});
