const API_BASE_URL = 'http://localhost:5001/api';

interface RequestOptions extends RequestInit {
  body?: any;
}

export const apiCall = async (endpoint: string, options: RequestOptions = {}) => {
  const token = localStorage.getItem('token');
  const headers = new Headers(options.headers || {});

  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const config: RequestInit = {
    ...options,
    headers,
  };

  if (options.body) {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

export const api = {
  get: (endpoint: string, options?: Omit<RequestOptions, 'body' | 'method'>) => 
    apiCall(endpoint, { ...options, method: 'GET' }),
  
  post: (endpoint: string, body?: any, options?: Omit<RequestOptions, 'body' | 'method'>) => 
    apiCall(endpoint, { ...options, method: 'POST', body }),
  
  put: (endpoint: string, body?: any, options?: Omit<RequestOptions, 'body' | 'method'>) => 
    apiCall(endpoint, { ...options, method: 'PUT', body }),
  
  delete: (endpoint: string, options?: Omit<RequestOptions, 'body' | 'method'>) => 
    apiCall(endpoint, { ...options, method: 'DELETE' }),
};
