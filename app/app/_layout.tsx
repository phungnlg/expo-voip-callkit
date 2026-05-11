import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { initCallService } from '../src/services/callService';
import { initFcm } from '../src/services/fcmService';
import { useAuth } from '../src/stores/authStore';
import '../src/services/fcm-background';

export default function Layout() {
  const hydrate = useAuth((s) => s.hydrate);
  useEffect(() => {
    hydrate();
    initCallService();
    initFcm();
  }, []);
  return <Stack screenOptions={{ headerTitle: 'VoIP Companion' }} />;
}
