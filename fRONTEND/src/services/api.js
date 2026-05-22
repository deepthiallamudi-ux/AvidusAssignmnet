import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const user = localStorage.getItem('user');

  if (user) {
    try {
      const userData = JSON.parse(user);

      if (userData.token) {
        config.headers.Authorization = `Bearer ${userData.token}`;
      }
    } catch (error) {
      localStorage.removeItem('user');
    }
  }

  return config;
});

const unwrapError = (error) => {
  throw error.response?.data || { message: error.message };
};

export const loginUser = async (email, password) => {
  try {
    const response = await API.post('/auth/login', { email, password });
    return response.data;
  } catch (error) {
    unwrapError(error);
  }
};

export const logoutUser = async () => {
  try {
    await API.post('/auth/logout');
  } catch (error) {
    return null;
  }
};

export const getAllUsers = async () => {
  try {
    const response = await API.get('/users');
    return response.data;
  } catch (error) {
    unwrapError(error);
  }
};

export const createUser = async (userData) => {
  try {
    const response = await API.post('/users', userData);
    return response.data;
  } catch (error) {
    unwrapError(error);
  }
};

export const updateUser = async (userId, userData) => {
  try {
    const response = await API.put(`/users/${userId}`, userData);
    return response.data;
  } catch (error) {
    unwrapError(error);
  }
};

export const updateUserStatus = async (userId, status) => {
  try {
    const response = await API.patch(`/users/${userId}/status`, { status });
    return response.data;
  } catch (error) {
    unwrapError(error);
  }
};

export const deleteUser = async (userId) => {
  try {
    const response = await API.delete(`/users/${userId}`);
    return response.data;
  } catch (error) {
    unwrapError(error);
  }
};

export const getAllTasks = async () => {
  try {
    const response = await API.get('/tasks');
    return response.data;
  } catch (error) {
    unwrapError(error);
  }
};

export const createTask = async (taskData) => {
  try {
    const response = await API.post('/tasks', taskData);
    return response.data;
  } catch (error) {
    unwrapError(error);
  }
};

export const updateTask = async (taskId, taskData) => {
  try {
    const response = await API.put(`/tasks/${taskId}`, taskData);
    return response.data;
  } catch (error) {
    unwrapError(error);
  }
};

export const deleteTask = async (taskId) => {
  try {
    const response = await API.delete(`/tasks/${taskId}`);
    return response.data;
  } catch (error) {
    unwrapError(error);
  }
};

export const getActivityLogs = async () => {
  try {
    const response = await API.get('/activity-logs');
    return response.data;
  } catch (error) {
    unwrapError(error);
  }
};

export const getAnalytics = async () => {
  try {
    const response = await API.get('/analytics');
    return response.data;
  } catch (error) {
    unwrapError(error);
  }
};

export default API;
