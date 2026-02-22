import axios from 'axios'

// Type reference for Vite environment variables
/// <reference types="vite/client" />

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000'


const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/api/v1/auth/login', { email, password }),
  register: (name: string, email: string, password: string) =>
    api.post('/api/v1/auth/register', { name, email, password }),
  logout: () => api.post('/api/v1/auth/logout'),
  me: () => api.get('/api/v1/auth/me'),
}


export const verificationApi = {
  verify: (email: string) =>
    api.post('/api/v1/verification/verify', { email }),
  verifyBatch: (emails: string[]) =>
    api.post('/api/v1/verification/verify/batch', { emails }),
  getStatus: (id: string) =>
    api.get(`/api/v1/verification/status/${id}`),
  getHistory: () =>
    api.get('/api/v1/verification/history'),
}


export const billingApi = {
  getSubscription: (companyId: string) =>
    api.get(`/api/v1/billing/subscription/${companyId}`),
  createSubscription: (data: { companyId: string; planId: string; paymentMethodId: string }) =>
    api.post('/api/v1/billing/subscription', data),
  getPaymentMethods: () =>
    api.get('/api/v1/billing/payment-methods'),
  createPaymentMethod: (data: { type: string; token: string }) =>
    api.post('/api/v1/billing/payment-method', data),
  getInvoices: (companyId: string) =>
    api.get(`/api/v1/billing/invoices/${companyId}`),
}


export default api
