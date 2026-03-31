import { View, Text, FlatList } from 'react-native';
import { useState, useEffect } from 'react';

export default function LogsScreen() {
  const [logs, setLogs] = useState([]);

  // Тут буде useEffect з fetch на твій бекенд, щоб завантажити логі

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <FlatList
        data={logs}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={{ padding: 15, borderBottomWidth: 1 }}>
            <Text>{item.event} - {item.timestamp}</Text>
          </View>
        )}
      />
    </View>
  );
}