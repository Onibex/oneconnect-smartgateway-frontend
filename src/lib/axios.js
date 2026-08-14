import axios from 'axios';
import Router from 'next/router';
import toast from 'react-hot-toast';
import { handleLogout } from '../functions/logout';
import { t } from 'i18next';

/**
 * Interceptor global de respuesta de axios.
 * Si una llamada API retorna 401 o 502 (token expirado / backend caído),
 * se ejecuta el logout automáticamente y se redirige al login.
 */
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401 || status === 502) {
      // Evitar múltiples redirecciones si ya estamos en login
      if (Router.pathname !== '/authentication/login') {
        handleLogout();
        toast.error(t('Your session has expired. Please log in again.'));

        // Pequeño delay para que el toast sea visible antes de redirigir
        setTimeout(() => {
          Router.push('/authentication/login');
        }, 1500);
      }
    }

    return Promise.reject(error);
  }
);

export default axios;