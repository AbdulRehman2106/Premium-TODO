import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ProjectsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>PROJECTS</Text>
      <Text style={styles.subtitle}>Coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050005', justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  title: { fontSize: 28, fontWeight: '900', fontStyle: 'italic', color: '#fff', letterSpacing: -1 },
  subtitle: { color: '#555', fontSize: 13, marginTop: 8 },
});
