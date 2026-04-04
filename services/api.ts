import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_BASE_URL = 'http://192.168.0.110:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Перехоплювач запитів (Request Interceptor)
 * Працює як митниця: перед тим як запит вилетить з телефону, 
 * ми додаємо до нього паспорт (JWT токен).
 */
api.interceptors.request.use(
  async (config) => {
    try {
      // Дістаємо токен, який ми зберегли при логіні
      const token = await SecureStore.getItemAsync('userToken');
      
      if (token) {
        // Додаємо його в заголовки за стандартом Bearer
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Помилка отримання токена для запиту:", error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;