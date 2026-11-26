/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import axios from 'axios';
import Router from 'next/router';
import toast from 'react-hot-toast';
import { handleLogout } from '../functions/logout';
import { t } from 'i18next';
import { getRefreshToken, refreshTokens } from './session';

// Login, refresh and logout must never trigger a refresh themselves
const NO_REFRESH_PATHS = ['/auth/signin', '/auth/refresh', '/auth/logout'];

const expireSession = () => {
  // Evitar múltiples redirecciones si ya estamos en login
  if (Router.pathname !== '/authentication/login') {
    handleLogout();
    toast.error(t('Your session has expired. Please log in again.'));

    // Pequeño delay para que el toast sea visible antes de redirigir
    setTimeout(() => {
      Router.push('/authentication/login');
    }, 1500);
  }
};

/**
 * Components build their Authorization header once; after a refresh, send the current token instead.
 */
axios.interceptors.request.use((config) => {
  const auth = config.headers?.Authorization || config.headers?.authorization;
  const current = typeof window !== 'undefined' ? localStorage.getItem('token_oc') : null;
  if (current && typeof auth === 'string' && auth.startsWith('Bearer ')) {
    config.headers.Authorization = `Bearer ${current}`;
  }
  return config;
});

/**
 * Interceptor global de respuesta de axios.
 * 401 (token expirado): renueva el token con el refresh token y reintenta la llamada una vez.
 * Si no se puede renovar, o el backend responde 502, se ejecuta el logout y se redirige al login.
 */
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const config = error.config || {};
    const isAuthCall = NO_REFRESH_PATHS.some((p) => (config.url || '').includes(p));

    if (status === 401 && !isAuthCall && !config._retried && getRefreshToken()) {
      try {
        const accessToken = await refreshTokens();
        config._retried = true;
        config.headers = { ...config.headers, Authorization: `Bearer ${accessToken}` };
        return axios(config);
      } catch (refreshError) {
        expireSession();
        return Promise.reject(error);
      }
    }

    if ((status === 401 && !isAuthCall) || status === 502) {
      expireSession();
    }

    return Promise.reject(error);
  }
);

export default axios;
