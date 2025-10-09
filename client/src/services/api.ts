import axios from 'axios';

const API_BASE_URL = '/api';

// 创建 axios 实例
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

// 交易相关API
export const transactionAPI = {
  // 获取所有交易
  getAllTransactions: async () => {
    const response = await api.get('/transactions');
    return response.data;
  },

  // 根据ID获取交易
  getTransactionById: async (id: string) => {
    const response = await api.get(`/transactions/${id}`);
    return response.data;
  },

  // 创建交易
  createTransaction: async (transactionData: {
    description: string;
    amount: number;
    type: 'income' | 'expense';
    category: string;
    date: string;
  }) => {
    const response = await api.post('/transactions', transactionData);
    return response.data;
  },

  // 更新交易
  updateTransaction: async (id: string, transactionData: {
    description?: string;
    amount?: number;
    type?: 'income' | 'expense';
    category?: string;
    date?: string;
  }) => {
    const response = await api.put(`/transactions/${id}`, transactionData);
    return response.data;
  },

  // 删除交易
  deleteTransaction: async (id: string) => {
    const response = await api.delete(`/transactions/${id}`);
    return response.data;
  },

  // 获取财务统计
  getFinancialStats: async () => {
    const response = await api.get('/transactions/stats/summary');
    return response.data;
  },

  // 根据类型获取交易
  getTransactionsByType: async (type: 'income' | 'expense') => {
    const response = await api.get(`/transactions/type/${type}`);
    return response.data;
  },

  // 获取分类统计
  getCategoryStats: async () => {
    const response = await api.get('/transactions/stats/categories');
    return response.data;
  },

  // 获取信用卡统计
  getCardStats: async () => {
    const response = await api.get('/transactions/stats/cards');
    return response.data;
  },

  // 获取月度趋势
  getMonthlyTrends: async () => {
    const response = await api.get('/transactions/stats/trends');
    return response.data;
  },

  // 获取AI置信度分析
  getConfidenceAnalysis: async () => {
    const response = await api.get('/transactions/stats/confidence');
    return response.data;
  },
};

// 健康检查API
export const healthAPI = {
  checkHealth: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;
