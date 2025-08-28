import axios from 'axios';

const api = axios.create({
  baseURL: 'http://176.120.17.181:9200/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const getSalons = async () => {
  const response = await api.get('/salons');
  return response.data;
};

export const getSalonDetails = async (salonId) => {
  const response = await api.get(`/salons/${salonId}`);
  return response.data;
};

export const createBooking = async (bookingData) => {
  const response = await api.post('/bookings', bookingData);
  return response.data;
};

export const getCustomerBookings = async () => {
  const response = await api.get('/bookings/me');
  return response.data;
};

export const cancelBooking = async (bookingId, canceledBy) => {
  const response = await api.post(`/bookings/${bookingId}/cancel`, { canceledBy });
  return response.data;
};

export const getCustomerWallet = async () => {
  const response = await api.get('/wallet/me');
  return response.data;
};

export const withdrawFromWallet = async (amount, cardNumber) => {
  const response = await api.post('/wallet/withdraw', { amount, cardNumber });
  return response.data;
};
