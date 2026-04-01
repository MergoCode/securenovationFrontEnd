import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Header from "@/components/layout/Header";
import Svg, { Path, Rect, Defs, G, ClipPath } from 'react-native-svg';
const API_URL = "http://192.168.0.110:3000/api";

export default function LockScreen() {
  const [isLocked, setIsLocked] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchLockStatus();
  }, []);

  const fetchLockStatus = async () => {
    try {
      const response = await fetch(`${API_URL}/lock-status`);
      const data = await response.json();
      setIsLocked(!data.status);
    } catch (error) {
      console.error("Не вдалося отримати статус замка:", error);
    }
  };

  const handleLongPress = async () => {
    setIsLoading(true);
    const actionToSend = isLocked ? "unlock" : "lock";

    try {
      const response = await fetch(`${API_URL}/mqtt/remote-control`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: actionToSend }),
      });

      const result = await response.json();

      if (result.success) {
        setIsLocked(!isLocked); // Змінюємо візуал

        // Фішка: якщо ESP32 сама закриває двері через 5 сек (реле відмикається),
        // ми можемо автоматично повернути кнопку в стан "ЗАЧИНЕНО" через 5 сек
        if (actionToSend === "unlock") {
          setTimeout(() => {
            fetchLockStatus(); // Перезапитуємо реальний статус з БД
          }, 5000);
        }
      } else {
        Alert.alert("Помилка MQTT", result.message || "Брокер не відповів");
      }
    } catch (error) {
      Alert.alert(
        "Помилка мережі",
        "Не вдалося з'єднатися з сервером. Перевір IP-адресу.",
      );
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Керування Замком" height={177} />

      <View style={styles.infoContainer}>
        <View style={styles.lockTitleContainer}>
        <Text style={styles.lockLabel}>Замок:</Text>
        <Text style={styles.lockValue}>secuRE Basic SRB-V1-01-0001</Text>
        </View>
<View style={styles.textAndSvg}>
        <Text style={styles.infoText}>
          Статус Wi-Fi: {'\n'}Підключено 
        </Text><Svg>
<G clipPath="url(#clip0_153_2083)">
<Path d="M6.87511 14.3746C6.87511 14.251 6.91177 14.1302 6.98045 14.0274C7.04912 13.9246 7.14673 13.8445 7.26094 13.7972C7.37514 13.7499 7.50081 13.7375 7.62205 13.7617C7.74328 13.7858 7.85465 13.8453 7.94206 13.9327C8.02946 14.0201 8.08899 14.1315 8.11311 14.2527C8.13722 14.3739 8.12484 14.4996 8.07754 14.6138C8.03023 14.728 7.95013 14.8256 7.84735 14.8943C7.74457 14.963 7.62373 14.9996 7.50011 14.9996C7.33435 14.9996 7.17538 14.9338 7.05817 14.8166C6.94096 14.6994 6.87511 14.5404 6.87511 14.3746ZM9.70949 13.0484C9.82666 12.9312 9.89248 12.7722 9.89248 12.6065C9.89248 12.4408 9.82666 12.2818 9.70949 12.1646C9.12347 11.5788 8.32875 11.2497 7.50011 11.2497C6.67148 11.2497 5.87676 11.5788 5.29074 12.1646C5.17689 12.2825 5.11389 12.4404 5.11532 12.6043C5.11674 12.7681 5.18247 12.9249 5.29835 13.0408C5.41423 13.1567 5.57099 13.2224 5.73486 13.2238C5.89874 13.2252 6.05661 13.1622 6.17449 13.0484C6.53179 12.7078 7.00648 12.5178 7.50011 12.5178C7.99374 12.5178 8.46844 12.7078 8.82574 13.0484C8.94294 13.1656 9.10189 13.2314 9.26762 13.2314C9.43334 13.2314 9.59229 13.1656 9.70949 13.0484ZM11.4776 11.2809C11.5948 11.1637 11.6606 11.0047 11.6606 10.839C11.6606 10.6733 11.5948 10.5143 11.4776 10.3971C10.4219 9.34376 8.99146 8.75218 7.50011 8.75218C6.00877 8.75218 4.57832 9.34376 3.52261 10.3971C3.40877 10.515 3.34577 10.6729 3.34719 10.8368C3.34862 11.0006 3.41435 11.1574 3.53023 11.2733C3.64611 11.3892 3.80287 11.4549 3.96674 11.4563C4.13061 11.4577 4.28849 11.3947 4.40636 11.2809C5.22774 10.462 6.34027 10.0022 7.50011 10.0022C8.65996 10.0022 9.77249 10.462 10.5939 11.2809C10.7111 11.3981 10.87 11.4639 11.0357 11.4639C11.2015 11.4639 11.3604 11.3981 11.4776 11.2809ZM3.74199 13.8503C3.75521 13.7693 3.75234 13.6864 3.73355 13.6065C3.71476 13.5266 3.68041 13.4512 3.63247 13.3846C3.58453 13.318 3.52394 13.2614 3.45415 13.2182C3.38437 13.175 3.30675 13.146 3.22574 13.1328C2.75346 13.0581 2.31462 12.8429 1.96636 12.5153C1.61811 12.1876 1.37658 11.7627 1.27324 11.2959C1.20599 10.8495 1.27959 10.3932 1.48381 9.99061C1.68803 9.588 2.0127 9.25908 2.41261 9.04964C2.7005 8.89167 2.91467 8.62675 3.00881 8.31215C3.10296 7.99755 3.06953 7.65854 2.91574 7.36839C2.67272 6.90556 2.52915 6.39702 2.49424 5.87543C2.45934 5.35384 2.53388 4.83071 2.71307 4.33963C2.89226 3.84854 3.17215 3.40034 3.53477 3.0238C3.89739 2.64726 4.33474 2.3507 4.81873 2.15315C5.30272 1.95559 5.82267 1.86142 6.34521 1.87666C6.86774 1.8919 7.38132 2.01622 7.85298 2.24165C8.32463 2.46708 8.74395 2.78863 9.084 3.18566C9.42406 3.5827 9.67735 4.04645 9.82761 4.54714C9.92011 4.84883 10.0849 5.12337 10.3076 5.34688C10.5304 5.57039 10.8044 5.73611 11.1057 5.82964C11.9222 6.0782 12.6289 6.59907 13.1079 7.30544C13.5869 8.01181 13.8094 8.86101 13.7382 9.71152C13.6824 10.3502 13.4548 10.9619 13.0796 11.4818C12.7044 12.0017 12.1955 12.4104 11.607 12.6646C11.4612 12.7381 11.35 12.8657 11.2971 13.0201C11.2442 13.1745 11.2538 13.3435 11.3238 13.4909C11.3939 13.6384 11.5188 13.7525 11.6719 13.8091C11.825 13.8656 11.9942 13.86 12.1432 13.7934C12.9325 13.4475 13.6134 12.8944 14.1138 12.1928C14.6141 11.4912 14.9152 10.6673 14.9851 9.80839C15.0795 8.67445 14.7823 7.54241 14.1432 6.60104C13.504 5.65966 12.5614 4.96584 11.4726 4.63527C11.3654 4.60195 11.2681 4.54263 11.1894 4.46259C11.1106 4.38255 11.0529 4.28427 11.0214 4.17652C10.6905 3.11407 10.0147 2.19235 9.10087 1.55732C8.18708 0.92229 7.08756 0.610234 5.97642 0.670565C4.86528 0.730896 3.80602 1.16017 2.96636 1.8904C2.1267 2.62064 1.55463 3.61011 1.34074 4.70214C1.12225 5.80707 1.29411 6.95359 1.82699 7.94589C1.19887 8.27432 0.688779 8.79042 0.367722 9.42234C0.0466652 10.0543 -0.0693806 10.7706 0.0357389 11.4715C0.178541 12.2016 0.54153 12.8704 1.07586 13.388C1.6102 13.9056 2.29024 14.247 3.02449 14.3665C3.1055 14.3797 3.18832 14.3769 3.26822 14.3581C3.34812 14.3393 3.42354 14.3049 3.49016 14.257C3.55679 14.2091 3.61332 14.1485 3.65653 14.0787C3.69974 14.0089 3.72878 13.9313 3.74199 13.8503Z" fill="white"/>
</G>
<Defs>
<ClipPath id="clip0_153_2083">
<Rect width="15" height="15" fill="white"/>
</ClipPath>
</Defs>

          </Svg>
          </View>
        <View style={styles.textAndSvg}>
          <Text style={styles.infoText}>Останнє відкриття: {'\n'}2026-04-01 14:30</Text>
          <Svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
<G clip-path="url(#clip0_153_2079)">
<Path d="M7.5 0C5.65344 0.00131648 3.87258 0.685389 2.5 1.92063V0.625C2.5 0.45924 2.43415 0.300269 2.31694 0.183058C2.19973 0.065848 2.04076 0 1.875 0C1.70924 0 1.55027 0.065848 1.43306 0.183058C1.31585 0.300269 1.25 0.45924 1.25 0.625V2.5C1.25 2.99728 1.44754 3.47419 1.79918 3.82583C2.15081 4.17746 2.62772 4.375 3.125 4.375H5C5.16576 4.375 5.32473 4.30915 5.44194 4.19194C5.55915 4.07473 5.625 3.91576 5.625 3.75C5.625 3.58424 5.55915 3.42527 5.44194 3.30806C5.32473 3.19085 5.16576 3.125 5 3.125H3.125C3.10392 3.12188 3.08305 3.11749 3.0625 3.11188C4.08095 2.08614 5.42383 1.44567 6.86192 1.29979C8.3 1.15391 9.74414 1.51166 10.9478 2.31198C12.1515 3.11229 13.0401 4.30556 13.462 5.68809C13.8839 7.07063 13.8128 8.55672 13.261 9.89271C12.7092 11.2287 11.7108 12.3318 10.4362 13.0136C9.16168 13.6954 7.69 13.9138 6.27239 13.6314C4.85477 13.349 3.57912 12.5833 2.66316 11.4651C1.7472 10.3469 1.24773 8.94547 1.25 7.5C1.25 7.33424 1.18415 7.17527 1.06694 7.05806C0.949732 6.94085 0.79076 6.875 0.625 6.875C0.45924 6.875 0.300269 6.94085 0.183058 7.05806C0.065848 7.17527 0 7.33424 0 7.5C0 8.98336 0.439867 10.4334 1.26398 11.6668C2.08809 12.9001 3.25943 13.8614 4.62987 14.4291C6.00032 14.9968 7.50832 15.1453 8.96318 14.8559C10.418 14.5665 11.7544 13.8522 12.8033 12.8033C13.8522 11.7544 14.5665 10.418 14.8559 8.96318C15.1453 7.50832 14.9968 6.00032 14.4291 4.62987C13.8614 3.25943 12.9001 2.08809 11.6668 1.26398C10.4334 0.439867 8.98336 0 7.5 0V0Z" fill="white"/>
<Path d="M7.5 3.75C7.33424 3.75 7.17527 3.81585 7.05806 3.93306C6.94085 4.05027 6.875 4.20924 6.875 4.375V7.5C6.87504 7.66575 6.94091 7.82469 7.05813 7.94188L8.93313 9.81688C9.051 9.93072 9.20888 9.99372 9.37275 9.9923C9.53662 9.99087 9.69338 9.92514 9.80926 9.80926C9.92514 9.69338 9.99087 9.53662 9.9923 9.37275C9.99372 9.20888 9.93072 9.051 9.81687 8.93313L8.125 7.24125V4.375C8.125 4.20924 8.05915 4.05027 7.94194 3.93306C7.82473 3.81585 7.66576 3.75 7.5 3.75Z" fill="white"/>
</G>
<Defs>
<ClipPath id="clip0_153_2079">
<Rect width="15" height="15" fill="white"/>
</ClipPath>
</Defs>
</Svg>

        </View>
        <View style={styles.textAndSvg}>
          <Text style={styles.infoText}>Ім'я замка: {'\n'}Zamok_Hata</Text>
        </View>
      </View>

      {/* Центральна зона керування */}
      <View style={styles.buttonWrapper}>
        <Text
          style={[
            styles.statusHeader,
            { color: isLocked ? "#F44336" : "#4CAF50" },
          ]}
        >
          {isLocked ? "БЛОКОВАНО" : "ВІДЧИНЕНО"}
        </Text>

        <Pressable
          style={({ pressed }) => [
            styles.mainButton,
            isLocked ? styles.lockedButton : styles.unlockedButton,
            pressed && styles.buttonPressed, // Легка анімація при стисканні
          ]}
          delayLongPress={3000} // ⏳ Рівно 3 секунди
          onLongPress={handleLongPress}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="large" color="#fff" />
          ) : (
            <Ionicons
              name={isLocked ? "lock-closed" : "lock-open"}
              size={80}
              color="#fff"
            />
          )}
        </Pressable>

        <Text style={styles.hintText}>
          {isLoading
            ? "Обробка команди..."
            : isLocked
              ? "Утримуйте 3 секунди, щоб відчинити"
              : "Автоблокування через 5с..."}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1A1A1A", alignItems: "center" },
  title: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "bold",
    marginTop: 50,
    marginBottom: 40,
  },
  textAndSvg: {
    flexDirection: 'row',
    alignItems: 'center',
    
},

  infoContainer: {
    width: "100%",
    alignItems: "start",
    marginBottom: 60,
    padding: 20,
  },
  lockTitleContainer: {
    marginBottom: 10,
    justifyContent: "center",
    alignItems: "center",
     
  },
  lockLabel: { color: "#fff", fontSize: 20, marginBottom: 4, fontWeight: "500" },
  lockValue: { color: "#fff", fontSize: 20, fontWeight: "500" },

  infoValue: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 15,
  },
  infoText: { color: "#aaa", fontSize: 12, marginBottom: 5 },

  buttonWrapper: { alignItems: "center", justifyContent: "center" },
  statusHeader: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    letterSpacing: 1,
  },

  mainButton: {
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    elevation: 20, // Тінь для Android
  },
  buttonPressed: {
    transform: [{ scale: 0.95 }], // Ефект вдавлювання
    opacity: 0.9,
  },
  lockedButton: {
    backgroundColor: "#2A2A2A",
    borderColor: "#444",
    shadowColor: "#F44336", // Червоне світіння (iOS)
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 25,
  },
  unlockedButton: {
    backgroundColor: "#4CAF50",
    borderColor: "#4CAF50",
    shadowColor: "#4CAF50",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 25,
  },

  hintText: { color: "#777", marginTop: 30, fontSize: 14 },
});
