import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView, Platform } from 'react-native';
import { createTask } from '../api/tasks';

const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

export default function AddTaskScreen({ navigation }: any) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('12:00');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!title.trim()) { Alert.alert('Error', 'Title is required'); return; }
    setLoading(true);
    try {
      await createTask({ title: title.trim(), description, priority, date, time });
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally { setLoading(false); }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>NEW TASK</Text>
      <TextInput style={styles.input} placeholder="Task title" placeholderTextColor="#666" value={title} onChangeText={setTitle} />
      <TextInput style={[styles.input, styles.textArea]} placeholder="Description (optional)" placeholderTextColor="#666" value={description} onChangeText={setDescription} multiline numberOfLines={3} />
      <Text style={styles.label}>PRIORITY</Text>
      <View style={styles.chipRow}>
        {PRIORITIES.map(p => (
          <TouchableOpacity key={p} style={[styles.chip, priority === p && styles.chipActive]} onPress={() => setPriority(p)}>
            <Text style={[styles.chipText, priority === p && styles.chipTextActive]}>{p.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.label}>DATE</Text>
      <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" placeholderTextColor="#666" />
      <Text style={styles.label}>TIME</Text>
      <TextInput style={styles.input} value={time} onChangeText={setTime} placeholder="HH:MM" placeholderTextColor="#666" />
      <TouchableOpacity style={styles.btn} onPress={handleCreate} disabled={loading}>
        {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.btnText}>CREATE TASK</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050005' },
  content: { padding: 24, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: '900', fontStyle: 'italic', color: '#fff', marginBottom: 24, letterSpacing: -1 },
  input: { backgroundColor: '#ffffff10', borderRadius: 12, borderWidth: 1, borderColor: '#ffffff20', padding: 14, color: '#fff', fontSize: 14, marginBottom: 12 },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  label: { color: '#888', fontSize: 10, fontWeight: '700', letterSpacing: 2, marginBottom: 8, marginTop: 8 },
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: '#ffffff10', borderWidth: 1, borderColor: '#ffffff20' },
  chipActive: { backgroundColor: '#FF008020', borderColor: '#FF0080' },
  chipText: { color: '#888', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  chipTextActive: { color: '#FF0080' },
  btn: { height: 52, borderRadius: 26, backgroundColor: '#FF0080', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  btnText: { color: '#000', fontWeight: '900', fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' },
});
