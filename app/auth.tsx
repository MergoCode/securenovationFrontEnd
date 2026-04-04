import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import LogoRE_SVG from "@/components/ui/logoRE";
import { router } from "expo-router";
import * as SecureStore from 'expo-secure-store';
import api from "@/services/api";

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Стейти для форми
  const [accessKey, setAccessKey] = useState(""); // Для логіну (Він же username в БД)
  
  // Для майбутньої реєстрації:
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [lockNumber, setLockNumber] = useState("");

  const handleSubmit = async () => {
    setIsLoading(true);

    try {
      if (isLogin) {
        // --- ЛОГІКА ВХОДУ ---
        if (!accessKey.trim()) {
          Alert.alert("Помилка", "Будь ласка, введіть ваш унікальний ключ доступу.");
          return;
        }

        // Робимо запит. На беку поле називається 'username'
        const response = await api.post('/login-user', { username: accessKey });
        console.log(response);
        if (response.data.success) {
          // Зберігаємо токен у захищене сховище
          await SecureStore.setItemAsync('userToken', response.data.token);
          // Опціонально зберігаємо ім'я
          await SecureStore.setItemAsync('userName', response.data.user.username);
          
          // Кидаємо на головний екран замка
          router.replace('/(tabs)/lock');
        } else {
            console.log("Помилка авторизації:", response.data.message);
            Alert.alert("Помилка авторизації", response.data.message || "Невідомий код помилки");
        }
      } else {
        // --- ЛОГІКА РЕЄСТРАЦІЇ ---
        // Поки що тут заглушка, бо реєстрацію ми домовились робити через адмінку майстра
        console.log("Реєстрація:", { fullName, email, password, phone, lockNumber });
        Alert.alert("Інфо", "Реєстрація нових замків наразі доступна лише через майстра.");
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || "Помилка з'єднання з сервером";
      Alert.alert("Помилка авторизації", msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        
        {/* --- ХЕДЕР (ГРАДІЄНТ) --- */}
        <LinearGradient
          colors={['#1A73E8', '#8AB4F8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <Text style={styles.welcomeText}>Вас вітає команда</Text>
            <LogoRE_SVG size={70} color="#FFFFFF" />
          </View>
        </LinearGradient>

        {/* --- ОСНОВНА ЧАСТИНА --- */}
        <View style={styles.formContainer}>
          
          {/* Перемикач Увійти / Зареєструватись */}
          <View style={styles.tabContainer}>
            <Pressable
              style={[styles.tabButton, isLogin ? styles.tabActive : styles.tabInactive]}
              onPress={() => setIsLogin(true)}
            >
              <Text style={styles.tabText}>Увійти</Text>
            </Pressable>
            
            <Pressable
              style={[styles.tabButton, !isLogin ? styles.tabActive : styles.tabInactive]}
              onPress={() => setIsLogin(false)}
            >
              <Text style={styles.tabText}>Зареєструватись</Text>
            </Pressable>
          </View>

          {/* Вхід як гість */}
          <Pressable onPress={() => router.replace('/(tabs)/lock')} style={styles.guestButton}>
            <Text style={styles.guestText}>Увійти як гість</Text>
          </Pressable>

          {/* --- ФОРМА ВВОДУ --- */}
          <View style={styles.inputsBlock}>
            
            {isLogin ? (
              // ДЛЯ ЛОГІНУ: Показуємо тільки інпут ключа
              <View style={[styles.inputRow, styles.lastInputRow]}>
                <Ionicons name="key-outline" size={20} color="#aaa" style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder="Унікальний ключ доступу"
                  placeholderTextColor="#777"
                  value={accessKey}
                  onChangeText={setAccessKey}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            ) : (
              // ДЛЯ РЕЄСТРАЦІЇ: Показуємо всі поля
              <>
                <View style={styles.inputRow}>
                  <Ionicons name="person-outline" size={20} color="#aaa" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="ПІБ"
                    placeholderTextColor="#777"
                    value={fullName}
                    onChangeText={setFullName}
                  />
                </View>

                <View style={styles.inputRow}>
                  <Ionicons name="at-outline" size={20} color="#aaa" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="email"
                    placeholderTextColor="#777"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>

                <View style={styles.inputRow}>
                  <Ionicons name="finger-print-outline" size={20} color="#aaa" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="password"
                    placeholderTextColor="#777"
                    secureTextEntry={true}
                    value={password}
                    onChangeText={setPassword}
                  />
                </View>

                <View style={styles.inputRow}>
                  <Ionicons name="phone-portrait-outline" size={20} color="#aaa" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="номер телефону"
                    placeholderTextColor="#777"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                  />
                </View>

                <View style={[styles.inputRow, styles.lastInputRow]}>
                  <Ionicons name="lock-closed-outline" size={20} color="#aaa" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="номер замка"
                    placeholderTextColor="#777"
                    value={lockNumber}
                    onChangeText={setLockNumber}
                  />
                </View>
              </>
            )}

          </View>

          {/* --- ГОЛОВНА КНОПКА --- */}
          <Pressable 
            style={({ pressed }) => [
              styles.submitButton,
              pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] }
            ]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>
                {isLogin ? "Увійти" : "Зареєструватись"}
              </Text>
            )}
          </Pressable>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// === СТИЛІ ===
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
  },
  scrollContent: {
    flexGrow: 1,
  },
  
  headerGradient: {
    width: '100%',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerContent: {
    alignItems: 'center',
  },
  welcomeText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '500',
    marginBottom: 5,
  },

  formContainer: {
    flex: 1,
    paddingHorizontal: 25,
    paddingTop: 40,
  },

  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  tabActive: {
    backgroundColor: '#8AB4F8',
  },
  tabInactive: {
    backgroundColor: '#A9A9A9',
  },
  tabText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },

  guestButton: {
    alignItems: 'center',
    marginBottom: 40,
  },
  guestText: {
    color: '#aaa',
    fontSize: 13,
  },

  inputsBlock: {
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    paddingVertical: 15,
  },
  lastInputRow: {
    // Стилі для останнього ряду
  },
  icon: {
    marginRight: 15,
    marginLeft: 5,
    width: 24,
    textAlign: 'center',
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 15,
  },

  submitButton: {
    backgroundColor: '#8AB4F8',
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 50,
    marginBottom: 30,
    alignSelf: 'center',
    minWidth: 200,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});