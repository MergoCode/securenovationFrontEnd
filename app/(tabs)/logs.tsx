import { View, Text, FlatList, Alert, StyleSheet, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import api from '@/services/api';
import Header from '@/components/layout/Header'; // Твій градієнтний хедер

export default function LogsScreen() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await api.get('/logs');
      
      // Гнучка перевірка: беремо дані або з response.data, або з response.data.logs
      const data = Array.isArray(response.data) ? response.data : response.data.logs;
      
      // Сортуємо, щоб нові були зверху (якщо бекенд не сортує)
      setLogs(data.reverse()); 
    } catch (error: any) {
      console.error("Помилка логів:", error.message);
      Alert.alert("Помилка", "Не вдалося завантажити історію подій");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <View style={styles.container}>
      <Header title="Історія подій" height={150} />

      {loading ? (
        <ActivityIndicator size="large" color="#1A73E8" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.listPadding}
          renderItem={({ item }) => (
            <View style={styles.logItem}>
              <View style={styles.logHeader}>
                <Text style={styles.eventText}>{item.event || "Подія"}</Text>
                <Text style={styles.timeText}>{item.timestamp ? new Date(item.timestamp).toLocaleTimeString() : ""}</Text>
              </View>
              <Text style={styles.messageText}>{item.message || item.details || "Немає опису"}</Text>
            </View>
          )}
          // Якщо масив пустий, виведемо приємний текст
          ListEmptyComponent={
            <Text style={styles.emptyText}>Історія порожня</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#1A1A1A' // Твій темний фон
  },
  listPadding: {
    padding: 20,
  },
  logItem: {
    backgroundColor: '#2A2A2A',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#1A73E8', // Синя смужка зліва для стилю
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  eventText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  timeText: {
    color: '#777',
    fontSize: 12,
  },
  messageText: {
    color: '#aaa',
    fontSize: 14,
  },
  emptyText: {
    color: '#555',
    textAlign: 'center',
    marginTop: 50,
  }
});