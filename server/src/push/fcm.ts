// High-priority FCM data message so Android can surface a full-screen call UI.
import admin from 'firebase-admin';
import { readFileSync } from 'node:fs';

function init() {
  if (admin.apps.length > 0) return;
  const path = process.env.FCM_SERVICE_ACCOUNT_PATH ?? './firebase-service-account.json';
  const credentials = JSON.parse(readFileSync(path, 'utf8'));
  admin.initializeApp({ credential: admin.credential.cert(credentials) });
}

export async function sendCallPush(opts: {
  fcmToken: string;
  uuid: string;
  peer: string;
  hasVideo?: boolean;
}): Promise<void> {
  init();
  await admin.messaging().send({
    token: opts.fcmToken,
    data: {
      type: 'incoming_call',
      uuid: opts.uuid,
      peer: opts.peer,
      hasVideo: String(opts.hasVideo ?? false),
    },
    android: {
      priority: 'high',
      ttl: 60_000,
    },
  });
}
