import API from './api.js';

const saveSession = ({ token, user }) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};

export const registerUser = async (payload) => {
  const response = await API.post('/auth/register', payload);
  saveSession(response.data.data);
  return response.data.data;
};

export const loginUser = async (email, password) => {
  const response = await API.post('/auth/login', { email, password });
  saveSession(response.data.data);
  return response.data.data;
};

export const getProfile = async () => {
  const response = await API.get('/auth/me');
  localStorage.setItem('user', JSON.stringify(response.data.data.user));
  return response.data.data.user;
};

export const updateProfile = async (payload) => {
  const response = await API.put('/auth/profile', payload);
  localStorage.setItem('user', JSON.stringify(response.data.data.user));
  return response.data.data.user;
};

export const logoutUser = async () => {
  try {
    await API.post('/auth/logout');
  } catch {
    // Clear local session regardless of server response
  } finally {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const isAuthenticated = () => {
  return Boolean(localStorage.getItem('token'));
};
