/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import axios from 'axios';

/**
 * Session handling (SOC2 MC.98): short-lived access token + rotating refresh token,
 * proactive refresh while the user is active and logout after inactivity.
 */

const ACCESS_TOKEN_KEY = 'token_oc';
const REFRESH_TOKEN_KEY = 'refresh_oc';
const TOKEN_EXP_KEY = 'token_exp_oc';
const LAST_ACTIVITY_KEY = 'last_activity_oc';

export const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const REFRESH_BEFORE_EXP_MS = 2 * 60 * 1000;
const CHECK_INTERVAL_MS = 30 * 1000;

// Own instance so refresh/logout calls never go through the global interceptors
const authClient = axios.create();
let refreshInFlight = null;

const authUrl = (path) =>
  `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/auth/${path}`;

export const getRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY);

/** Stores the tokens returned by /auth/signin or /auth/refresh. */
export const storeTokens = (data) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
  if (data.refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
  }
  if (data.expiresIn) {
    localStorage.setItem(TOKEN_EXP_KEY, String(Date.now() + data.expiresIn * 1000));
  }
  markActivity();
};

export const markActivity = () => {
  try {
    localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
  } catch (e) {
    // storage not available
  }
};

/**
 * Gets a new access token. Concurrent callers share one request; if another tab already rotated
 * the refresh token, retries once with the newer one.
 */
export const refreshTokens = () => {
  if (!refreshInFlight) {
    const used = getRefreshToken();
    refreshInFlight = authClient
      .post(authUrl('refresh'), { refreshToken: used })
      .catch((error) => {
        const latest = getRefreshToken();
        if (latest && latest !== used) {
          return authClient.post(authUrl('refresh'), { refreshToken: latest });
        }
        throw error;
      })
      .then((response) => {
        storeTokens(response.data);
        return response.data.accessToken;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
};

/** Ends the session on the server (best effort; local logout continues regardless). */
export const revokeSession = () => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    return Promise.resolve();
  }
  return authClient.post(authUrl('logout'), { refreshToken }).catch(() => {});
};

/**
 * Tracks user activity, refreshes the access token before it expires while the user is active,
 * and calls onIdle after IDLE_TIMEOUT_MS without activity. Returns a cleanup function.
 */
export const startSessionWatch = (onIdle) => {
  let lastWrite = 0;
  const onActivity = () => {
    const now = Date.now();
    if (now - lastWrite > 15000) {
      lastWrite = now;
      markActivity();
    }
  };
  const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];
  events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));

  const timer = window.setInterval(() => {
    if (!localStorage.getItem(ACCESS_TOKEN_KEY)) {
      return;
    }
    const now = Date.now();
    // Shared across tabs through localStorage
    const lastActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY) || now);
    if (now - lastActivity > IDLE_TIMEOUT_MS) {
      onIdle();
      return;
    }
    const exp = Number(localStorage.getItem(TOKEN_EXP_KEY) || 0);
    if (exp && getRefreshToken() && exp - now < REFRESH_BEFORE_EXP_MS) {
      refreshTokens().catch(() => {});
    }
  }, CHECK_INTERVAL_MS);

  return () => {
    events.forEach((e) => window.removeEventListener(e, onActivity));
    window.clearInterval(timer);
  };
};
