import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  ScrollView,
  Animated,
  Easing
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Header from "@/components/layout/Header";
import Svg, { Path } from "react-native-svg";
import api from "@/services/api";

export default function LockScreen() {
  const [lockData, setLockData] = useState({
    isLocked: true,
    lastEvent: "Завантаження...",
    name: "Очікування...",
    wifiConnected: false
  });
  const [isLoading, setIsLoading] = useState(false);
  
  const isCooldown = useRef(false);
  const hasTriggered = useRef(false);
  const expansionAnim = useRef(new Animated.Value(0)).current;

  // Опитування статусу кожні 7 секунд для актуальності
  useEffect(() => {
    fetchLockStatus();
    const interval = setInterval(fetchLockStatus, 7000);
    return () => clearInterval(interval);
  }, []);

  const fetchLockStatus = async () => {
    try {
      const response = await api.get("/info");
      if (response.data.success) {
        let data = response.data.data;

        // Перевіряємо, чи є рядок з часом і чи він не порожній
        if (data.lastEvent && data.lastEvent.includes(',')) {
          try {
            // Розбиваємо рядок "02.04.2026, 23:05:00" на частини
            // (\d+) ловить цифри: [1]день, [2]місяць, [3]рік, [4]години, [5]хвилини, [6]секунди
            const match = data.lastEvent.match(/(\d+)\.(\d+)\.(\d+),\s+(\d+):(\d+):(\d+)/);
            
            if (match) {
              const [ , day, month, year, hours, minutes, seconds ] = match;
              
              // Створюємо дату (місяці в JS йдуть від 0 до 11, тому month - 1)
              const date = new Date(
                parseInt(year), 
                parseInt(month) - 1, 
                parseInt(day), 
                parseInt(hours), 
                parseInt(minutes), 
                parseInt(seconds)
              );

              // Додаємо заповітні 3 години
              date.setHours(date.getHours() + 3);

              // Записуємо назад у красивому форматі
              data.lastEvent = date.toLocaleString('uk-UA', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              });
            }
          } catch (e) {
            console.error("Помилка парсингу дати:", e);
          }
        }

        setLockData(data);
      }
    } catch (error) {
      console.error("Статус запиту: помилка", error);
    }
  };

  const handleToggle = async () => {
    // Якщо вже йде запит - ігноруємо
    if (isCooldown.current) return;

    setIsLoading(true);
    isCooldown.current = true;
    
    const actionToSend = lockData.isLocked ? "unlock" : "lock";

    try {
      const response = await api.post("/mqtt/remote-control", { action: actionToSend });

      if (response.data.success) {
        // Чекаємо 1.5 секунди, щоб ESP32 встигла відпрацювати і брокер оновив retained message
        setTimeout(async () => {
          await fetchLockStatus();
          setIsLoading(false);
          isCooldown.current = false;
        }, 2000);
      } else {
        throw new Error("Брокер не підтвердив команду");
      }
    } catch (error: any) {
      setIsLoading(false);
      isCooldown.current = false;
      Alert.alert("Помилка", error.response?.data?.message || "Зв'язок перервано");
    }
  };

  // --- ЛОГІКА ТРИВАЛОГО НАТИСКАННЯ ---
  const handlePressIn = () => {
    if (!lockData.isLocked || isLoading || isCooldown.current) return; 
    
    hasTriggered.current = false;

    Animated.timing(expansionAnim, {
      toValue: 1,
      duration: 2000, // 2 секунди на заповнення
      easing: Easing.out(Easing.quad),
      useNativeDriver: false, 
    }).start(({ finished }) => {
      // Якщо анімація дійшла до кінця і ми ще не тригернули
      if (finished && !hasTriggered.current) {
        hasTriggered.current = true;
        handleToggle();
        resetAnim(0); // Миттєво ховаємо коло після спрацювання
      }
    });
  };

  const handlePressOut = () => {
    if (!hasTriggered.current) {
      resetAnim(300); // Плавно повертаємо назад, якщо відпустили раніше
    }
  };

  const resetAnim = (duration: number) => {
    Animated.timing(expansionAnim, {
      toValue: 0,
      duration: duration,
      useNativeDriver: false,
    }).start();
  };

  return (
    <View style={styles.container}>
      <Header title="Керування Замком" height={150} />

      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>Активний замок:</Text>
            <Text style={styles.cardTitle}>{lockData.name}</Text>
          </View>

          <View style={styles.cardBody}>
            <View style={styles.infoColumn}>
              <View style={styles.infoRow}>
                <Text style={styles.infoText}>Статус: {lockData.isLocked ? "Зачинено " : "Відчинено "}</Text>
                <Ionicons name={lockData.isLocked ? "lock-closed" : "lock-open"} size={14} color="#fff" />
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoText}>Wi-Fi: {lockData.wifiConnected ? "Онлайн " : "Офлайн "}</Text>
                <View style={{ marginLeft: 5 }}>
                    <WifiIcon color={lockData.wifiConnected ? "#4CAF50" : "#F44336"} />
                </View>
              </View>

              <View style={[styles.infoRow, { alignItems: 'flex-start' }]}>
                <View style={{ flex: 1 }}>
                   <Text style={styles.infoText}>Останній івент:</Text>
                   <Text style={[styles.infoText, { marginTop: 4, color: '#aaa', fontSize: 10 }]}>
                     {lockData.lastEvent}
                   </Text>
                </View>
              </View>
            </View>

            <View style={styles.buttonColumn}>
              <View style={[styles.buttonOuterRing, { borderColor: lockData.isLocked ? "#444" : "#4CAF50" }]}>
                
                {/* Анімоване коло прогресу */}
                <Animated.View style={[
                  styles.expansionCircle,
                  {
                    transform: [{
                      scale: expansionAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 1.3] 
                      })
                    }],
                    opacity: expansionAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 0.7]
                    })
                  }
                ]} />

                <Pressable
                  onPressIn={handlePressIn}
                  onPressOut={handlePressOut}
                  onPress={() => { 
                    // Для закриття достатньо звичайного кліку
                    if (!lockData.isLocked && !isLoading) handleToggle(); 
                  }}
                  style={({ pressed }) => [
                    styles.mainButton,
                    lockData.isLocked ? styles.lockedButton : styles.unlockedButton,
                    pressed && !lockData.isLocked && styles.buttonPressed,
                  ]}
                >
                  {isLoading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Ionicons name={lockData.isLocked ? "lock-closed" : "lock-open"} size={42} color="#fff" />
                  )}
                </Pressable>
              </View>
              <Text style={styles.hintText}>
                {lockData.isLocked ? "Утримуйте для\nвідчинення" : "Натисніть для\nзачинення"}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1E1E1E" },
  scrollContent: { padding: 25, paddingBottom: 50 },
  card: { width: "100%", marginTop: 10 },
  cardHeader: { alignItems: "center", marginBottom: 35 },
  cardLabel: { color: "#888", fontSize: 14, fontWeight: "500", marginBottom: 5 },
  cardTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  cardBody: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  infoColumn: { flex: 1 },
  infoRow: { flexDirection: "row", alignItems: "center", marginBottom: 18 },
  infoText: { color: "#ddd", fontSize: 13, marginRight: 5 },
  buttonColumn: { alignItems: "center", width: 140 },
  buttonOuterRing: { 
    width: 125, height: 125, borderRadius: 65, borderWidth: 2, 
    alignItems: "center", justifyContent: "center", overflow: 'hidden' 
  },
  expansionCircle: { position: 'absolute', width: 125, height: 125, borderRadius: 65, backgroundColor: '#4CAF50' },
  mainButton: { 
    width: 95, height: 95, borderRadius: 50, alignItems: "center", 
    justifyContent: "center", elevation: 8, zIndex: 2 
  },
  buttonPressed: { transform: [{ scale: 0.96 }] },
  lockedButton: { backgroundColor: "#333" },
  unlockedButton: { backgroundColor: "#4CAF50" },
  hintText: { color: "#666", fontSize: 11, textAlign: "center", marginTop: 12, lineHeight: 15 },
});

// Іконка Wi-Fi
const WifiIcon = ({ color = "white" }) => (
    <Svg width="14" height="14" viewBox="0 0 15 15">
        <Path d="M7.5 14.3746C7.5 14.251 7.53666 14.1302 7.60534 14.0274C7.67401 13.9246 7.77162 13.8445 7.88583 13.7972C8 13.7499 8.12567 13.7375 8.24691 13.7617C8.36814 13.7858 8.47951 13.8453 8.56692 13.9327C8.65432 14.0201 8.71385 14.1315 8.73797 14.2527C8.76208 14.3739 8.7497 14.4996 8.7024 14.6138C8.6551 14.728 8.575 14.8256 8.47222 14.8943C8.36944 14.963 8.2486 14.9996 8.125 14.9996C7.95924 14.9996 7.80027 14.9338 7.68306 14.8166C7.56585 14.6994 7.5 14.5404 7.5 14.3746Z" fill={color} />
        <Path d="M9.70949 13.0484C9.82666 12.9312 9.89248 12.7722 9.89248 12.6065C9.89248 12.4408 9.82666 12.2818 9.70949 12.1646C9.12347 11.5788 8.32875 11.2497 7.50011 11.2497C6.67148 11.2497 5.87676 11.5788 5.29074 12.1646C5.17689 12.2825 5.11389 12.4404 5.11532 12.6043C5.11674 12.7681 5.18247 12.9249 5.29835 13.0408C5.41423 13.1567 5.57099 13.2224 5.73486 13.2238C5.89874 13.2252 6.05661 13.1622 6.17449 13.0484C6.53179 12.7078 7.00648 12.5178 7.50011 12.5178C7.99374 12.5178 8.46844 12.7078 8.82574 13.0484C8.94294 13.1656 9.10189 13.2314 9.26762 13.2314C9.43334 13.2314 9.59229 13.1656 9.70949 13.0484Z" fill={color} />
    </Svg>
);