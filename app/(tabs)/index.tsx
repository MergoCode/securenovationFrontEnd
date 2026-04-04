import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  Pressable 
} from "react-native";
import Header from "@/components/layout/Header";
import * as SecureStore from 'expo-secure-store';

// Дані наших товарів (масив об'єктів)
const PRODUCTS = [
  {
    id: '1',
    title: 'secuRE Core',
    description: 'Базовий варіант для тих, кому важлива безпека в першу чергу. Містить усі базові функції, проте позбавлений NFC і можливості реєструвати користувачів.',
    image: require('@/assets/images/concept_3.jpg'),
    imagePosition: 'left', // Картинка зліва
  },
  {
    id: '2',
    title: 'secuRE Fusion',
    description: 'Ідеальне поєднання, для людей які цінують функціонал і стиль. Окрім базових функцій містить NFC-рідер, що дозволяє відчиняти двері ключ-картою та реєструвати нових користувачів.',
    image: require('@/assets/images/concept_1.jpg'),
    imagePosition: 'right', // Картинка справа
  },
  {
    id: '3',
    title: 'secuRE Omni',
    description: 'Преміальний варіант. Якщо вам важлива універсальність і можливість установки системи в будь яке середовище, то ваш вибір - secuRE Omni. Містить всі доступні на даний момент функції а також має елегатний та багатий дизайн.',
    image: require('@/assets/images/concept_2.jpg'),
    imagePosition: 'left', // Картинка зліва
  }
];

export default function HomeScreen() {
  const [userName, setUserName] = useState("Користувач");

  useEffect(() => {
    const getUserName = async () => {
      try {
        const savedName = await SecureStore.getItemAsync('userName');
        if (savedName) {
          // Робимо так само, як у профілі: обрізаємо до дефіса
          const displayName = savedName.split('-')[0];
          setUserName(displayName);
        }
      } catch (e) {
        console.log("Помилка отримання імені:", e);
      }
    };

    getUserName();
  }, []);

  return (
    <View style={styles.container}>
      <Header 
        showLogo={true} 
        showGreeting={true} 
        userName={userName} // Тепер передаємо змінну зі стейту
        height={250} 
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Дізнайтесь більше про наші товари</Text>

        {PRODUCTS.map((product) => {
          const isLeft = product.imagePosition === 'left';
          return (
            <View 
              key={product.id} 
              style={[
                styles.card, 
                !isLeft && { flexDirection: 'row-reverse' } 
              ]}
            >
              <Image source={product.image} style={styles.cardImage} />
              
              <View style={[
                styles.textContainer, 
                isLeft ? { paddingLeft: 15 } : { paddingRight: 15 }
              ]}>
                <Text style={[styles.cardTitle, !isLeft && { textAlign: 'right' }]}>
                  {product.title}
                </Text>
                
                <Text style={[styles.cardDesc, !isLeft && { textAlign: 'right' }]}>
                  {product.description}
                </Text>
                
                <Pressable 
                  style={[
                    styles.orderButton, 
                    isLeft ? { alignSelf: 'flex-end' } : { alignSelf: 'flex-start' }
                  ]}
                  onPress={() => console.log(`Замовлено ${product.title}`)}
                >
                  <Text style={styles.orderButtonText}>Замовити</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E', // Темний фон як на лок-скріні
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 25,
    marginTop: 10,
  },
  card: {
    flexDirection: 'row',
    marginBottom: 30,
    alignItems: 'stretch',
  },
  cardImage: {
    width: 140,
    height: 160,
    resizeMode: 'cover',
    borderRadius: 4, // Легке закруглення, якщо треба (можеш прибрати, якщо хочеш гострі кути)
  },
  textContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 12,
    color: '#ccc',
    lineHeight: 16,
    marginBottom: 15,
  },
  orderButton: {
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  orderButtonText: {
    color: '#000',
    fontSize: 13,
    fontWeight: 'bold',
  },
});