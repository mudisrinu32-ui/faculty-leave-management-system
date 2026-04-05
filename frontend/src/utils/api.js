import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
  return config;
});

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  getProfile: () => API.get('/auth/profile'),
};

export const leaveAPI = {
  apply: (data) => API.post('/leaves/apply', data),
  getMyLeaves: () => API.get('/leaves/my'),
  getAllLeaves: (status) => API.get(`/leaves/all?status=${status || 'all'}`),
  action: (id, data) => API.put(`/leaves/${id}/action`, data),
  cancel: (id) => API.delete(`/leaves/${id}`),
  getStats: () => API.get('/leaves/stats'),
};

export default API;
