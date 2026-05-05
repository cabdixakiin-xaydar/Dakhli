
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, query, where } = require('firebase/firestore');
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
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const targetEmail = "abdifatahmohamudabdi1@gmail.com";

async function findUser() {
    console.log(`Searching for user with email: ${targetEmail}...`);

    try {
        const usersRef = collection(db, "users");
        const snapshot = await getDocs(usersRef);

        let found = false;
        snapshot.forEach(doc => {
            const data = doc.data();
            if (data.email === targetEmail) {
                console.log(`FOUND! UID: ${doc.id}`);
                found = true;
            }
        });

        if (!found) {
            console.log("User not found in 'users' collection.");
        }
    } catch (error) {
        console.error("FAILED:", error);
    }
}

findUser().then(() => {
    setTimeout(() => process.exit(0), 2000);
});
