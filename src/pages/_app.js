/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { useEffect } from 'react';
import Head from 'next/head';
import Router from 'next/router';
import toast, { Toaster } from 'react-hot-toast';
import { t } from 'i18next';
import { startSessionWatch } from '../lib/session';
import { handleLogout } from '../functions/logout';
import { Provider as ReduxProvider } from 'react-redux';
import nProgress from 'nprogress';
import { CacheProvider } from '@emotion/react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { SplashScreen } from '../components/splash-screen';
import {
  SettingsConsumer,
  SettingsProvider,
} from '../contexts/settings-context';
import {
  AuthConsumer,
  AuthProvider
} from '../contexts/project-context';
import { gtmConfig } from '../config';
import { gtm } from '../lib/gtm';
import '../lib/axios';
import { store } from '../store';
import { createTheme } from '../theme';
import { createEmotionCache } from '../utils/create-emotion-cache';
import '../i18n';
import { useSettings } from '../hooks/use-settings';
import { useState } from 'react';
import "./custom.css";

Router.events.on('routeChangeStart', nProgress.start);
Router.events.on('routeChangeError', nProgress.done);
Router.events.on('routeChangeComplete', nProgress.done);

const clientSideEmotionCache = createEmotionCache();

const App = (props) => {
  const { Component, emotionCache = clientSideEmotionCache, pageProps } = props;

  const getLayout = Component.getLayout ?? ((page) => page);

  useEffect(() => {
    gtm.initialize(gtmConfig);
  }, []);

  // SOC2: close the session after 30 minutes without activity and keep the access token fresh
  useEffect(() => startSessionWatch(() => {
    handleLogout();
    toast.error(t('Your session was closed due to inactivity.'));
    Router.push('/authentication/login');
  }), []);

  console.warn = () => { };

  const getValues = (settings) => ({
    theme: settings.theme,
  });
  const [theme, setTheme] = useState('');
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));

  useEffect(() => {
    setValues(getValues(settings));
  }, [settings]);

  return (
    <CacheProvider value={emotionCache}>
      <Head>
        <title>One Connect</title>
        <meta name='viewport' content='initial-scale=1, width=device-width' />
      </Head>
      <ReduxProvider store={store}>
        <AuthProvider>
          <SettingsProvider>
            <SettingsConsumer>
              {({ settings }) => (
                <ThemeProvider
                  theme={createTheme({
                    direction: settings.direction,
                    responsiveFontSizes: settings.responsiveFontSizes,
                    mode: settings.theme,
                  })}
                >
                  <CssBaseline />
                  <Toaster 
                    position='top-center' 
                    toastOptions={{
                      style: {
                        maxWidth: '600px',
                        wordBreak: 'break-word',
                        padding: '16px'
                      },
                      duration: 6000,
                    }}
                  />
                  <AuthConsumer>
                    {(auth) =>
                      !auth.isInitialized ? (
                        <SplashScreen />
                      ) : (
                        getLayout(<Component {...pageProps} />)
                      )
                    }
                  </AuthConsumer>
                </ThemeProvider>
              )}
            </SettingsConsumer>
          </SettingsProvider>
        </AuthProvider>
      </ReduxProvider>
    </CacheProvider>
  );
};

export default App;