import axios from 'axios';

const API_URL = 'http://localhost:3001/api/entries';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const login = (credentials) => axios.post('http://localhost:3001/api/auth/login', credentials);

export const register = (userData) => axios.post('http://localhost:3001/api/auth/register', userData);

export const getEntries = () => axios.get(API_URL, { headers: getAuthHeaders() });

export const createEntry = (data) => axios.post(API_URL, data, { headers: getAuthHeaders() });

export const updateEntry = (id, data) => axios.patch(`${API_URL}/${id}`, data, { headers: getAuthHeaders() });

export const deleteEntry = (id) => axios.delete(`${API_URL}/${id}`, { headers: getAuthHeaders() });

