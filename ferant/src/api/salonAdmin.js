import axios from 'axios';

const api = axios.create({
  baseURL: 'http://176.120.17.181:9200/api',
  headers: {
    'Content-Type': 'application/json',
    'x-salon-token': localStorage.getItem('salonToken'),
  },
});

export const getAdminBookings = async () => {
  const response = await api.get('/admin/bookings');
  return response.data;
};
export const getStaff = async () => {
  const response = await api.get('/staff');
  return response.data;
};

export const deleteStaff = async (staffId) => {
  const response = await api.delete(`/staff/${staffId}`);
  return response.data;
};
export const addService = async (serviceData) => {
  const response = await api.post('/service', serviceData);
  return response.data;
};

export const getSalonServices = async () => {
  const response = await api.get('/salon/services');
  return response.data;
};
export const addStaff = async (staffData) => {
  const response = await api.post('/staff', staffData);
  return response.data;
};

export const getSalonSettlement = async () => {
  const response = await api.get('/admin/settlement'); // فرض بر وجود این endpoint
  return response.data;
};

export const settleFunds = async (settlementData) => {
  const response = await api.post('/admin/settle', settlementData);
  return response.data;
};
