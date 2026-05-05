const { initializeApp } = require('firebase/app');
const { getFirestore, doc, getDoc } = require('firebase/firestore');
const fs = require('fs');
const path = require('path');

const envPath = path.join(process.cwd(), '.env.local');
const env = {};
if (fs.existsSync(envPath)) {
    const file = fs.readFileSync(envPath, 'utf8');
    file.split('\n').forEach(line => {
        const parts = line.split('=');
        if (parts.length >= 2) env[parts[0].trim()] = parts.slice(1).join('=').trim().replace(/^["'](.*)["']$/, '$1');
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

const uid = "qxQPnqpkNvcHc8I3vzqNd4emp6I2";

async function check() {
    console.log(`Checking Admins Collection for UID: ${uid}`);
    const adminRef = doc(db, "admins", uid);
    const snap = await getDoc(adminRef);
    
    if (snap.exists()) {
        console.log("✅ Admin record FOUND:", snap.data());
    } else {
        console.log("❌ Admin record NOT FOUND.");
    }

    console.log(`Checking User Profile for UID: ${uid}`);
    const userRef = doc(db, "users", uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
        console.log("✅ User profile FOUND:", userSnap.data());
    } else {
        console.log("❌ User profile NOT FOUND.");
    }
}

check().catch(err => {
    if (err.code === 'permission-denied') {
        console.log("Permission Denied (Checking Guest Access?)");
    } else {
        console.error(err);
    }
    process.exit(1);
});
