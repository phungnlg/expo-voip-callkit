import { Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { useAuth } from '../stores/authStore';
import { api } from './api';
import { presentIncomingCall } from './callService';

export async function initFcm() {
  if (Platform.OS !== 'android') return;

  const status = await messaging().requestPermission();
  if (status === messaging.AuthorizationStatus.DENIED) return;

  const fcmToken = await messaging().getToken();
  const { token } = useAuth.getState();
  if (token && fcmToken) await api.registerFcmToken(token, fcmToken);

  messaging().onTokenRefresh(async (newToken) => {
    const t = useAuth.getState().token;
    if (t) await api.registerFcmToken(t, newToken);
  });

  // Foreground - present incoming-call UI via CallKeep ConnectionService.
  messaging().onMessage(async (message) => {
    if (message.data?.type === 'incoming_call') {
      presentIncomingCall(String(message.data.uuid), String(message.data.peer ?? 'Unknown'));
    }
  });

  // Background / quit: a separate headless task handler is registered in index.js
  // see ./fcm-background.ts
}
