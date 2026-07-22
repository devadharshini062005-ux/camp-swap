import admin from "firebase-admin";

// Verifies the Firebase ID token the frontend gets after Google Sign-In.
// Needs FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY in .env
// (download these from Firebase Console -> Project Settings -> Service Accounts -> Generate new private key).
let initialized = false;

function ensureInitialized() {
  if (initialized) return;
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // .env stores the key with literal "\n" -- convert back to real newlines
      privateKey: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    }),
  });
  initialized = true;
}

export async function verifyFirebaseToken(idToken) {
  ensureInitialized();
  return admin.auth().verifyIdToken(idToken); // throws if invalid/expired
}
