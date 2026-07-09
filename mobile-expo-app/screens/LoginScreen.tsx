import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { setToken } from '../api/client';

const API_URL = 'http://localhost:8000';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (!email || !password) { Alert.alert('Error', 'Fill all fields'); return; }
    setLoading(true);
    try {
      if (isRegister) {
        const r = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        if (!r.ok) { const d = await r.json(); throw new Error(d.detail || 'Register failed'); }
      }
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString(),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.detail || 'Login failed'); }
      const data = await res.json();
      await setToken(data.access_token);
      navigation.replace('Main');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally { setLoading(false); }
  };

  const handleGuest = () => navigation.replace('Main');

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.content}>
        <Text style={styles.logo}>TODO</Text>
        <Text style={styles.subtitle}>{isRegister ? 'CREATE ACCOUNT' : 'SIGN IN'}</Text>
        <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#666" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#666" value={password} onChangeText={setPassword} secureTextEntry />
        <TouchableOpacity style={styles.primaryBtn} onPress={handleAuth} disabled={loading}>
          {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.primaryBtnText}>{isRegister ? 'CREATE ACCOUNT' : 'SIGN IN'}</Text>}
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setIsRegister(!isRegister)}>
          <Text style={styles.toggleText}>{isRegister ? 'Have an account? Sign in' : "Don't have an account? Sign up"}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.guestBtn} onPress={handleGuest}>
          <Text style={styles.guestBtnText}>Continue as Guest</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050005', justifyContent: 'center' },
  content: { padding: 32, alignItems: 'center' },
  logo: { fontSize: 48, fontWeight: '900', fontStyle: 'italic', color: '#fff', letterSpacing: -1, marginBottom: 4 },
  subtitle: { fontSize: 10, fontWeight: '700', letterSpacing: 3, color: '#888', marginBottom: 32 },
  input: { width: '100%', height: 52, backgroundColor: '#ffffff10', borderRadius: 12, borderWidth: 1, borderColor: '#ffffff20', paddingHorizontal: 16, color: '#fff', fontSize: 14, marginBottom: 12 },
  primaryBtn: { width: '100%', height: 52, borderRadius: 26, backgroundColor: '#FF0080', justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  primaryBtnText: { color: '#000', fontWeight: '900', fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' },
  toggleText: { color: '#FF0080', fontSize: 13, marginTop: 16 },
  guestBtn: { width: '100%', height: 52, borderRadius: 26, borderWidth: 1, borderColor: '#ffffff20', justifyContent: 'center', alignItems: 'center', marginTop: 12 },
  guestBtnText: { color: '#fff', fontWeight: '700', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase' },
});
