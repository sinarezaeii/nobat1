import axios from 'axios';

const api = axios.create({
  baseURL: '176.120.17.181/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const sendOtp = async (data) => {
  const response = await api.post('/auth/send-otp', data);
  return response.data;
};

export const verifyOtp = async (data) => {
  const response = await api.post('/auth/verify-otp', data);
  // Store token and role from backend response
  return response.data; // { token: '...', role: '...' }
};
