import messaging from '@react-native-firebase/messaging';
import RNCallKeep from 'react-native-callkeep';

// Registered as a headless task so Android can surface the full-screen call UI
// even when the JS engine is killed.
messaging().setBackgroundMessageHandler(async (message) => {
  if (message.data?.type === 'incoming_call') {
    const uuid = String(message.data.uuid);
    const peer = String(message.data.peer ?? 'Unknown');
    RNCallKeep.displayIncomingCall(uuid, peer, peer, 'generic', false);
  }
});
