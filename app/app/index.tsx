import { useEffect } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../src/stores/authStore';
import { useCallStore, CallEntry } from '../src/stores/callStore';
import { api } from '../src/services/api';

const BG: Record<string, string> = {
  accepted: '#16a34a',
  declined: '#dc2626',
  missed: '#f59e0b',
  ended: '#0ea5e9',
  ringing: '#a3a3a3',
};

export default function Home() {
  const token = useAuth((s) => s.token);
  const { history, setHistory } = useCallStore();

  useEffect(() => {
    if (!token) {
      router.replace('/login');
      return;
    }
    let cancelled = false;
    api
      .callHistory(token)
      .then((h) => {
        if (!cancelled) {
          const mapped: CallEntry[] = h.map((c) => ({
            id: c.id,
            peer: c.peer,
            direction: c.direction,
            status: c.status as CallEntry['status'],
            startedAt: Date.parse(c.at),
          }));
          setHistory(mapped);
        }
      })
      .catch(() => undefined);
    const hb = setInterval(() => api.heartbeat(token).catch(() => undefined), 30_000);
    api.setPresence(token, true).catch(() => undefined);
    return () => {
      cancelled = true;
      clearInterval(hb);
      api.setPresence(token, false).catch(() => undefined);
    };
  }, [token]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Call history</Text>
      <FlatList
        data={history}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.peer}>{item.peer}</Text>
              <Text style={styles.meta}>
                {item.direction === 'in' ? 'incoming' : 'outgoing'} - {new Date(item.startedAt).toLocaleString()}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: BG[item.status] ?? '#a3a3a3' }]}>
              <Text style={styles.badgeText}>{item.status}</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No calls yet</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: '#eee' },
  peer: { fontSize: 16, fontWeight: '600' },
  meta: { fontSize: 12, color: '#666' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  empty: { color: '#888', textAlign: 'center', marginTop: 24 },
});
