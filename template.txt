import React, { useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity, Alert } from "react-native";

const BACKEND_URL = "http://192.168.0.110:3000";

export default function App() {
  const [isLoading, setIsLoading] = useState(false);

  const sendCommand = async (action) => {
    console.log("🚀 Кнопка натиснута, готуюсь відправити:", action); 
    console.log("🔗 URL запиту:", `${BACKEND_URL}/api/mqtt/remote-control`); 
    setIsLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/mqtt/remote-control`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action }),
      });
      const text = await response.text(); 
      console.log("Response from server:", text);

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}: ${text}`);
      }

      const data = JSON.parse(text); 

      if (response.ok) {
        Alert.alert("Успіх", data.message);
      } else {
        Alert.alert("Помилка", data.message || "Щось пішло не так");
      }
    } catch (error) {
      console.log("--- DEBUG ERROR ---");
      console.log("Message:", error.message);
      if (error.response) {
        console.log("Status:", error.response.status);
        console.log("Data:", error.response.data);
      } else {
        console.log("No response from server (Network Error)");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Smart Lock Control</Text>

      <TouchableOpacity
        style={[styles.button, styles.unlockBtn]}
        onPress={() => sendCommand("unlock")}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>ВІДЧИНИТИ (UNLOCK)</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.lockBtn]}
        onPress={() => sendCommand("lock")}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>ЗАЧИНИТИ (LOCK)</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1e1e1e", // Темна тема
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 40,
  },
  button: {
    width: "100%",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
    elevation: 3, // Тінь для Android
  },
  unlockBtn: {
    backgroundColor: "#4CAF50", // Зелений
  },
  lockBtn: {
    backgroundColor: "#F44336", // Червоний
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
});
