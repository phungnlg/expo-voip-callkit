import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../src/stores/authStore';
import { api } from '../src/services/api';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const setSession = useAuth((s) => s.setSession);

  const submit = async () => {
    setBusy(true);
    setErr(null);
    try {
      const res = await api.login(phone.trim(), code.trim());
      await setSession(res.token, res.userId);
      router.replace('/');
    } catch (e: any) {
      setErr(e?.message ?? 'login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign in</Text>
      <TextInput style={styles.input} placeholder="Phone (E.164)" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <TextInput style={styles.input} placeholder="OTP code" keyboardType="number-pad" value={code} onChangeText={setCode} />
      <Pressable style={[styles.btn, busy && styles.btnDis]} onPress={submit} disabled={busy}>
        <Text style={styles.btnText}>{busy ? '...' : 'Sign in'}</Text>
      </Pressable>
      {err ? <Text style={styles.err}>{err}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16 },
  btn: { backgroundColor: '#0ea5e9', padding: 14, borderRadius: 8, alignItems: 'center' },
  btnDis: { opacity: 0.6 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  err: { color: '#dc2626' },
});
