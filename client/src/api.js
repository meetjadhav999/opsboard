import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const message = (err) => err.response?.data?.message || 'Cannot reach the server';

export const logout = () => { localStorage.clear(); window.location.assign('/login'); };

api.interceptors.response.use(undefined, (err) => {
  if (err.response?.status === 401 && localStorage.getItem('token')) logout();
  return Promise.reject(err);
});

export function useFetch(url) {
  const [state, setState] = useState({});
  const load = useCallback(() => api.get(url)
    .then((res) => setState({ url, data: res.data }))
    .catch((err) => setState({ url, error: message(err) })), [url]);
  useEffect(() => { load(); }, [load]);
  return { ...(state.url === url ? state : {}), reload: load };
}
