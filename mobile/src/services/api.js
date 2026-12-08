
import axios from 'axios';
import { Platform } from 'react-native';
import { obterToken } from './authStorage';

const IP_DO_COMPUTADOR = '10.24.9.40';

const api = axios.create({
  baseURL:
    Platform.OS === 'web'
      ? 'http://localhost:3000'
      : `http://${IP_DO_COMPUTADOR}:3000`,
  timeout: 20000,
});

api.interceptors.request.use(async (config) => {
  const token = await obterToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
