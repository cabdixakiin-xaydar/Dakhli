const admin = require('firebase-admin');
const serviceAccount = require('./service-account.json');

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

const db = admin.firestore();
const email = "abdifatahmohamudabdi1@gmail.com";

async function checkAdmin() {
    console.log(`Checking Firestore for: ${email}`);

    // Check users collection
    const usersSnap = await db.collection('users').where('email', '==', email).get();
    if (usersSnap.empty) {
        console.log("❌ User NOT found in 'users' collection.");
    } else {
        console.log(`✅ User found in 'users' collection. UID: ${usersSnap.docs[0].id}`);
        console.log("Data:", usersSnap.docs[0].data());
    }

    // Check admins collection
    const adminsSnap = await db.collection('admins').get();
    const adminDoc = adminsSnap.docs.find(d => d.id === email || d.data().email === email);

    if (!adminDoc) {
        console.log("❌ User NOT found in 'admins' collection.");
    } else {
        console.log(`✅ User found in 'admins' collection. ID: ${adminDoc.id}`);
        console.log("Data:", adminDoc.data());
    }
}

checkAdmin().catch(console.error);
