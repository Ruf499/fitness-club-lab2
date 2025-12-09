import axios from 'axios';
import { Client, Membership, Statistics } from '../types';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Перехватчик для обработки ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Ошибка от сервера
      console.error('API Error:', error.response.data);
      return Promise.reject({
        message: error.response.data.error || 'Ошибка сервера',
        status: error.response.status,
      });
    } else if (error.request) {
      // Нет ответа от сервера
      console.error('No response from server');
      return Promise.reject({
        message: 'Не удалось подключиться к серверу',
        status: 0,
      });
    } else {
      // Ошибка настройки запроса
      console.error('Request setup error:', error.message);
      return Promise.reject({
        message: 'Ошибка настройки запроса',
        status: -1,
      });
    }
  }
);

// Клиенты
export const clientApi = {
  getAll: () => api.get<Client[]>('/clients'),
  getById: (id: number) => api.get<Client>(`/clients/${id}`),
  create: (data: Omit<Client, 'id'>) => api.post<Client>('/clients', data),
  update: (id: number, data: Partial<Client>) => api.put<Client>(`/clients/${id}`, data),
  delete: (id: number) => api.delete(`/clients/${id}`),
  search: (query: string) => api.get<Client[]>(`/clients/search?q=${query}`),
};

// Абонементы
export const membershipApi = {
  getAll: () => api.get<Membership[]>('/memberships'),
  getById: (id: number) => api.get<Membership>(`/memberships/${id}`),
  create: (data: Omit<Membership, 'id'>) => api.post<Membership>('/memberships', data),
  update: (id: number, data: Partial<Membership>) => api.put<Membership>(`/memberships/${id}`, data),
  delete: (id: number) => api.delete(`/memberships/${id}`),
};

// Статистика
export const statsApi = {
  get: () => api.get<Statistics>('/statistics'),
};

// Проверка здоровья API
export const healthApi = {
  check: () => api.get('/health'),
};