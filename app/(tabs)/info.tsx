import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Header from "@/components/layout/Header";

export default function InfoScreen() {
  // На майбутнє: тут буде стейт обраного замка
  const [selectedLock, setSelectedLock] = useState("Zamok_Hata");

  return (
    <View style={styles.container}>
      <Header title="Інформація" height={150} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Випадаючий список (Селектор) */}
        <Pressable 
          style={styles.dropdown}
          onPress={() => console.log("Відкрити список замків")}
        >
          <Text style={styles.dropdownText}>
            Оберіть замок:  <Text style={styles.dropdownValue}>{selectedLock}</Text>
          </Text>
          <Ionicons name="chevron-down" size={20} color="#fff" />
        </Pressable>

        {/* Список характеристик */}
        <View style={styles.listContainer}>
          
          <View style={styles.listItem}>
            <Text style={styles.listLabel}>Серійний номер замка:</Text>
            {/* Сюди потім вставиш {lock.serialNumber} */}
            <Text style={styles.listValue}>SRB-V1-01-0001</Text>
          </View>
          
          <View style={styles.listItem}>
            <Text style={styles.listLabel}>Версія прошивки:</Text>
            {/* Сюди потім вставиш {lock.firmware} */}
            <Text style={styles.listValue}>v1.2.4</Text>
          </View>
          
          <View style={styles.listItem}>
            <Text style={styles.listLabel}>Ім'я замка:</Text>
            {/* Сюди потім вставиш {lock.name} */}
            <Text style={styles.listValue}>{selectedLock}</Text>
          </View>
          
          <View style={styles.listItem}>
            <Text style={styles.listLabel}>Дата останнього івента:</Text>
            {/* Сюди потім вставиш {lock.lastEvent} */}
            <Text style={styles.listValue}>2026-04-01 14:30</Text>
          </View>

        </View>

        {/* Кнопка Report a bug */}
        <View style={styles.buttonWrapper}>
          <Pressable 
            onPress={() => console.log("Report bug pressed")}
            style={({ pressed }) => [
              pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] }
            ]}
          >
            <LinearGradient
              // Кольори градієнта (світло-синій -> темно-синій)
              colors={['#8AB4F8', '#3A7BD5']} 
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.bugButton}
            >
              <Text style={styles.bugButtonText}>Report a bug</Text>
            </LinearGradient>
          </Pressable>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E', // Темний фон екрану
  },
  scrollContent: {
    padding: 20,
    paddingTop: 30,
    paddingBottom: 50,
  },
  
  // Стилі селектора
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#2A2A2A', // Трохи світліший за фон
    borderWidth: 1,
    borderColor: '#444',
    borderRadius: 25,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  dropdownText: {
    color: '#ccc',
    fontSize: 16,
    fontWeight: '500',
  },
  dropdownValue: {
    color: '#fff',
    fontWeight: 'bold',
  },

  // Стилі списку
  listContainer: {
    width: '100%',
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between', // Розносить лейбл і значення по краях
    alignItems: 'center',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#333', // Сіра лінія
  },
  listLabel: {
    color: '#999',
    fontSize: 14,
  },
  listValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },

  // Стилі кнопки
  buttonWrapper: {
    marginTop: 80,
    alignItems: 'center',
  },
  bugButton: {
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 30,
    minWidth: 200,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5, // Тінь для Android
    shadowColor: '#1A73E8', // Тінь для iOS
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  bugButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});