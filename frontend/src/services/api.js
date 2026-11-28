import axios from 'axios';

export const produtosApi = axios.create({
  baseURL: import.meta.env.VITE_PRODUTOS_API || 'http://localhost:3001',
  timeout: 4000
});

export const pedidosApi = axios.create({
  baseURL: import.meta.env.VITE_PEDIDOS_API || 'http://localhost:3002',
  timeout: 4000
});
