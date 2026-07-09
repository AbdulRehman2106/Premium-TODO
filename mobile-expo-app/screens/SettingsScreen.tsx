import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { removeToken } from '../api/client';

export default function SettingsScreen({ navigation }: any) {
  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => { await removeToken(); navigation.reset({ index: 0, routes: [{ name: 'Login' }] }); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>SETTINGS</Text>
      <View style={styles.card}>
        <Text style={styles.appName}>Neural TODO</Text>
        <Text style={styles.version}>Version 1.0.0</Text>
      </View>
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>LOGOUT</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050005', padding: 24, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: '900', fontStyle: 'italic', color: '#fff', marginBottom: 24, letterSpacing: -1 },
  card: { backgroundColor: '#ffffff08', borderRadius: 16, padding: 24, borderWidth: 1, borderColor: '#ffffff10', alignItems: 'center' },
  appName: { color: '#fff', fontSize: 18, fontWeight: '700' },
  version: { color: '#555', fontSize: 12, marginTop: 4 },
  logoutBtn: { height: 52, borderRadius: 26, borderWidth: 1, borderColor: '#ef444440', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  logoutText: { color: '#ef4444', fontWeight: '700', fontSize: 11, letterSpacing: 2 },
});
