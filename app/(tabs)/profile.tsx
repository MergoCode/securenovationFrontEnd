import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  Pressable, 
  ScrollView,
  Switch,
  ActivityIndicator
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Header from "@/components/layout/Header";
import { router } from "expo-router";
import * as SecureStore from 'expo-secure-store';

export default function ProfileScreen() {
  const [isDarkTheme, setIsDarkTheme] = useState(true);
  const [userName, setUserName] = useState<string>("Завантаження...");
  const [isLoading, setIsLoading] = useState(true);

  const toggleTheme = () => setIsDarkTheme(previousState => !previousState);

  // Перевірка токена при завантаженні екрану
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await SecureStore.getItemAsync('userToken');
        
        if (!token) {
          // Якщо токена немає, викидаємо на екран авторизації
          router.replace('/auth');
          return;
        }

        // Якщо токен є, дістаємо ім'я
        const savedName = await SecureStore.getItemAsync('userName');
        if (savedName) {
          // Обрізаємо ключ до першого дефіса (напр. "Vitya-8F3K" -> "Vitya")
          const displayName = savedName.split('-')[0];
          setUserName(displayName);
        } else {
          setUserName("Користувач");
        }
      } catch (error) {
        console.error("Помилка читання з SecureStore", error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Функція виходу з акаунта
  const handleLogout = async () => {
    await SecureStore.deleteItemAsync('userToken');
    await SecureStore.deleteItemAsync('userName');
    router.replace('/auth');
  };

  // Поки йде перевірка, показуємо лоадер
  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerLoader]}>
        <ActivityIndicator size="large" color="#8AB4F8" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title="Профіль користувача" height={220} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Блок аватарки */}
        <View style={styles.avatarWrapper}>
          <Image 
            source={{ uri: "https://i.pinimg.com/736x/8a/87/4c/8a874c7e42d7650f55fb8f0a2b535a09.jpg" }} 
            style={styles.avatar} 
          />
          <Pressable style={styles.changePhotoRow} onPress={() => console.log("Змінити фото")}>
            <Text style={styles.changePhotoText}>Змінити фото</Text>
            <Ionicons name="camera" size={14} color="#aaa" />
          </Pressable>
        </View>

        {/* Список даних користувача */}
        <View style={styles.infoList}>
          
          {/* Ім'я (Динамічне) */}
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={22} color="#aaa" style={styles.icon} />
            <Text style={styles.infoText}>{userName}</Text>
          </View>

          {/* Перемикач теми */}
          <View style={[styles.infoRow, styles.themeRow]}>
            <View style={styles.themeLeft}>
              <Ionicons name="eye-outline" size={22} color="#aaa" style={styles.icon} />
              <Text style={styles.infoText}>Змінити тему</Text>
            </View>
            <Switch
              trackColor={{ false: "#767577", true: "#8AB4F8" }}
              thumbColor={"#f4f3f4"}
              ios_backgroundColor="#3e3e3e"
              onValueChange={toggleTheme}
              value={isDarkTheme}
            />
          </View>

        </View>

        {/* Кнопка ВИХОДУ */}
        <View style={styles.buttonWrapper}>
          <Pressable 
            onPress={handleLogout}
            style={({ pressed }) => [
              pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] }
            ]}
          >
            <LinearGradient
              // Зробив трохи червонуватим градієнт для логауту (можеш повернути синій, якщо хочеш)
              colors={['#E57373', '#D32F2F']} 
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.editButton}
            >
              <Text style={styles.editButtonText}>Вийти з акаунта</Text>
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
    backgroundColor: '#1E1E1E',
  },
  centerLoader: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  avatarWrapper: {
    alignItems: 'center',
    marginTop: -70, 
    marginBottom: 20,
  },
  avatar: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 4,
    borderColor: '#1E1E1E', 
    backgroundColor: '#333',
  },
  changePhotoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    padding: 5,
  },
  changePhotoText: {
    color: '#aaa',
    fontSize: 12,
    marginRight: 6,
  },
  infoList: {
    width: '100%',
    paddingHorizontal: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  themeRow: {
    justifyContent: 'space-between',
    borderBottomWidth: 0, // Останній елемент можна без лінії
  },
  themeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 15,
    width: 24,
    textAlign: 'center',
  },
  infoText: {
    color: '#ccc',
    fontSize: 15,
    fontWeight: '500',
  },
  buttonWrapper: {
    marginTop: 60,
    alignItems: 'center',
  },
  editButton: {
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 30,
    minWidth: 220,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
});