import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Function to get CSRF token from Django
const getCsrfToken = () => {
  const cookies = document.cookie.split(';');
  for (let cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === 'csrftoken') {
      return value;
    }
  }
  return null;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,  // This ensures cookies (session, CSRF) are sent with requests
  headers: {
    'Content-Type': 'application/json',
  },
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
});

// Fetch CSRF token on app load
let csrfToken = null;
export const fetchCsrfToken = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/auth/csrf/`, {
      withCredentials: true
    });
    csrfToken = response.data.csrfToken;
    console.log('CSRF token fetched:', csrfToken);
    // Also set it in cookies for future requests
    document.cookie = `csrftoken=${csrfToken}; path=/; SameSite=Lax`;
    return csrfToken;
  } catch (error) {
    console.warn('Could not fetch CSRF token:', error);
    return null;
  }
};

// Fetch CSRF token immediately (but don't block on it)
fetchCsrfToken().catch(() => {
  // Will retry after login
});

// Add CSRF token to all requests
api.interceptors.request.use(
  (config) => {
    // Try to get from cookies first, then use fetched token
    const token = getCsrfToken() || csrfToken;
    if (token && ['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase())) {
      config.headers['X-CSRFToken'] = token;
      console.log('Adding CSRF token to request:', config.url);
    } else if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase())) {
      console.warn('No CSRF token available for request:', config.url);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url, 'Headers:', config.headers);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      console.error('Network Error: Make sure Django server is running on http://127.0.0.1:8000');
    }
    if (error.response?.status === 403) {
      console.error('403 Forbidden - Possible causes:');
      console.error('1. CSRF token missing or invalid');
      console.error('2. User not authenticated');
      console.error('3. Session expired');
      console.error('Response:', error.response.data);
      // Try to refresh CSRF token
      fetchCsrfToken();
    }
    return Promise.reject(error);
  }
);

// Cars API
export const carAPI = {
  getAll: (params = {}) => api.get('/cars/', { params }),
  getById: (id) => api.get(`/cars/${id}/`),
  create: (data) => api.post('/cars/', data),
  update: (id, data) => api.put(`/cars/${id}/`, data),
  delete: (id) => api.delete(`/cars/${id}/`),
};

// Bookings API
export const bookingAPI = {
  getAll: () => api.get('/bookings/'),
  getById: (id) => api.get(`/bookings/${id}/`),
  create: (data) => api.post('/bookings/', data),
  update: (id, data) => api.patch(`/bookings/${id}/`, data),
};

// Payments API
export const paymentAPI = {
  getAll: () => api.get('/payments/'),
  create: (data) => api.post('/payments/', data),
};

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  logout: () => api.post('/auth/logout/'),
  getCurrentUser: () => api.get('/auth/me/'),
};

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard/'),
  getUsers: () => api.get('/users/'),
};

export default api;

