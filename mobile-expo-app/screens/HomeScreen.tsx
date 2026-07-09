import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getTasks, deleteTask, Task } from '../api/tasks';

const PRIORITY_COLORS: Record<string, string> = { low: '#22c55e', medium: '#eab308', high: '#f97316', urgent: '#ef4444' };
const STATUS_COLORS: Record<string, string> = { todo: '#6366f1', 'in-progress': '#f59e0b', done: '#22c55e' };

export default function HomeScreen({ navigation }: any) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try { setTasks(await getTasks()); }
    catch { /* silent */ }
    finally { setLoading(false); }
  };

  useFocusEffect(useCallback(() => { fetchTasks(); }, []));

  const handleDelete = (id: string, title: string) => {
    Alert.alert('Delete Task', `Delete "${title}"?`, [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteTask(id); fetchTasks(); } },
    ]);
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#FF0080" /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>TASKS</Text><Text style={styles.count}>{tasks.length}</Text></View>
      <FlatList
        data={tasks}
        keyExtractor={t => t.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchTasks} tintColor="#FF0080" />}
        ListEmptyComponent={<Text style={styles.empty}>No tasks yet</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onLongPress={() => handleDelete(item.id, item.title)}>
            <View style={[styles.priorityDot, { backgroundColor: PRIORITY_COLORS[item.priority] || '#888' }]} />
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              {item.description ? <Text style={styles.cardDesc} numberOfLines={1}>{item.description}</Text> : null}
              <View style={styles.cardFooter}>
                <View style={[styles.badge, { backgroundColor: `${STATUS_COLORS[item.status]}20` }]}>
                  <Text style={[styles.badgeText, { color: STATUS_COLORS[item.status] }]}>{item.status}</Text>
                </View>
                <Text style={styles.date}>{item.date}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddTask')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050005', paddingTop: 60 },
  center: { flex: 1, backgroundColor: '#050005', justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '900', fontStyle: 'italic', color: '#fff', letterSpacing: -1 },
  count: { fontSize: 14, color: '#888', alignSelf: 'flex-end' },
  card: { flexDirection: 'row', backgroundColor: '#ffffff08', marginHorizontal: 16, marginBottom: 10, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#ffffff10' },
  priorityDot: { width: 4, borderRadius: 2, marginRight: 12 },
  cardContent: { flex: 1 },
  cardTitle: { color: '#fff', fontSize: 15, fontWeight: '700' },
  cardDesc: { color: '#888', fontSize: 12, marginTop: 4 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  date: { color: '#555', fontSize: 11, marginLeft: 'auto' },
  fab: { position: 'absolute', bottom: 24, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#FF0080', justifyContent: 'center', alignItems: 'center', elevation: 8 },
  fabText: { color: '#000', fontSize: 28, fontWeight: '300', lineHeight: 30 },
  empty: { color: '#555', textAlign: 'center', marginTop: 100, fontSize: 14 },
});
