import React, { useState } from "react";
import { View, Text, StyleSheet, Alert, FlatList, ActivityIndicator } from "react-native";
import Header from "@/components/layout/Header";
import api from "@/services/api";

export default function App() {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <View style={styles.container}>
      <Header showLogo={true} showGreeting={true} height={259}/>
    </View>
  )
}
  
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 18,
    marginTop: 20,
    color: '#333',
  },
});