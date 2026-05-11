import { Platform, Linking } from 'react-native';
import RNCallKeep from 'react-native-callkeep';
import VoipPushNotification from 'react-native-voip-push-notification';
import { useCallStore } from '../stores/callStore';
import { useAuth } from '../stores/authStore';
import { api } from './api';

const CALLKEEP_OPTIONS = {
  ios: {
    appName: 'VoIP Companion',
    supportsVideo: false,
    maximumCallGroups: '1',
    maximumCallsPerCallGroup: '1',
    includesCallsInRecents: false,
  },
  android: {
    alertTitle: 'Permissions required',
    alertDescription: 'This app needs phone account access to surface call UI',
    cancelButton: 'Cancel',
    okButton: 'OK',
    foregroundService: {
      channelId: 'com.phungnlg.voipcompanion.calls',
      channelName: 'Incoming Calls',
      notificationTitle: 'Incoming call',
      notificationIcon: 'ic_launcher',
    },
  },
};

let initialized = false;

export async function initCallService() {
  if (initialized) return;
  initialized = true;

  await RNCallKeep.setup(CALLKEEP_OPTIONS);
  RNCallKeep.setAvailable(true);

  RNCallKeep.addEventListener('answerCall', ({ callUUID }) => onAnswer(callUUID));
  RNCallKeep.addEventListener('endCall', ({ callUUID }) => onEnd(callUUID));
  RNCallKeep.addEventListener('didDisplayIncomingCall', ({ callUUID }) => {
    // CallKit / ConnectionService surfaced the UI
    console.log('displayed incoming call', callUUID);
  });

  if (Platform.OS === 'ios') {
    VoipPushNotification.addEventListener('register', async (voipToken: string) => {
      const { token } = useAuth.getState();
      if (token) await api.registerVoipToken(token, voipToken);
    });
    VoipPushNotification.addEventListener('notification', (notification: any) => {
      // Payload from server: { uuid, peer, hasVideo }
      const uuid: string = notification.uuid;
      const peer: string = notification.peer ?? 'Unknown';
      useCallStore.getState().startIncoming(uuid, peer);
      RNCallKeep.displayIncomingCall(uuid, peer, peer, 'generic', false);
    });
    VoipPushNotification.registerVoipToken();
  }
}

export function presentIncomingCall(uuid: string, peer: string) {
  useCallStore.getState().startIncoming(uuid, peer);
  RNCallKeep.displayIncomingCall(uuid, peer, peer, 'generic', false);
}

async function onAnswer(callUUID: string) {
  const { token } = useAuth.getState();
  if (!token) {
    RNCallKeep.endCall(callUUID);
    return;
  }
  try {
    const { deepLink } = await api.acceptCall(token, callUUID);
    useCallStore.getState().accept();
    if (deepLink) Linking.openURL(deepLink);
  } catch {
    RNCallKeep.endCall(callUUID);
  }
}

async function onEnd(callUUID: string) {
  const { token } = useAuth.getState();
  const store = useCallStore.getState();
  if (token && store.active?.status === 'ringing') {
    await api.declineCall(token, callUUID).catch(() => undefined);
    store.decline();
  } else {
    store.end();
  }
}
