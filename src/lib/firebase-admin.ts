import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";

let adminApp: admin.app.App | null = null;

function initializeAdmin() {
  if (adminApp) return adminApp;

  if (!admin.apps.length) {
    try {
      const serviceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      };

      adminApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
      });

      console.log("[Firebase Admin] Initialized securely");
    } catch (error) {
      console.error("[Firebase Admin] Initialization error:", error);
      throw error;
    }
  } else {
    adminApp = admin.apps[0]!;
  }

  return adminApp;
}

export function getAdminAuth() {
  const app = initializeAdmin();
  return app.auth();
}

export function getAdminDb() {
  const app = initializeAdmin();
  return getFirestore(app);
}