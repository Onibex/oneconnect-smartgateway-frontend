/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import Head from 'next/head';
import NextLink from 'next/link';
import { GuestGuard } from '../../components/authentication/guest-guard';
import { OCLogin } from '../../components/authentication/oc-login';
import {
  Box,
  Card,
  Container,
  Divider,
  Typography,
  Grid
} from '@mui/material';
import { gtm } from '../../lib/gtm';
import {
  useEffect,
  useState
} from 'react';
import { PopUp } from '../../components/popup';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../hooks/use-settings';
import axios from 'axios';

const Login = () => {
  const getValues = (settings) => ({
    theme: settings.theme,
  });
  const { t } = useTranslation();
  const [theme, setTheme] = useState('');
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));

  const [versions, setVersions] = useState({
    sapOtelBridgeVersion: 'v0.0.0',
    producerVersion: 'v0.0.0',
    consumerVersion: 'v0.0.0'
  });

  useEffect(() => {
    setValues(getValues(settings));
    gtm.push({ event: 'page_view' });

    const fetchVersions = async () => {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE}/builder/api/v1/versions`);
        setVersions({
          sapOtelBridgeVersion: response.data.sapotelbridge,
          producerVersion: response.data.producer,
          consumerVersion: response.data.consumer
        });
      } catch (error) {
        console.error("Error fetching versions:", error);
      }
    };
    fetchVersions();
  }, [settings]);

  return (
    <>
      <Head>
        <title>Login | One Connect</title>
      </Head>
      <main
        style={{
          background: "linear-gradient(to right, #2D4975, #3680C0)"
        }}>
        <Container
          maxWidth='sm'
          sx={{
            minHeight: '100vh',
            py: {
              xs: '130px',
              md: '130px',
            },
          }}
        >
          <Card
            sx={{
              boxShadow: '0px 20px 100px 5px rgba(0, 0, 0, 0.7)',
              flexGrow: 1,
              borderRadius: 3,
              pl: 6,
              pr: 6,
              pb: 6,
              pt: 3
            }}
          >
            <Box
              sx={{
                alignItems: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <Grid item xs={12} md={12} style={{ width: '70%' }}>
                <img
                  src={
                    values.theme === 'light'
                      ? '/static/oneConnectLogo/light/logo-oneconnect.png'
                      : '/static/oneConnectLogo/light/logo-oneconnect.png'
                  }
                  style={{
                    width: '100%',
                    height: '100%'
                  }}
                />
              </Grid>
              <Grid item xs={12} md={12}
                style={{
                  marginTop: '8px'
                }}
              >
                <Typography
                  color='textSecondary'
                  style={{
                    fontWeight: 'normal',
                    fontSize: '30px'
                  }}
                >
                  {t('Welcome')}
                </Typography>
              </Grid>
              <Grid item xs={12} md={12}
                style={{
                  marginTop: '8px'
                }}
              >
                <Typography
                  color='textSecondary'
                  style={{
                    fontWeight: 'normal',
                    fontSize: '17px'
                  }}
                >
                  {t('Log in to One Connect')}
                </Typography>
              </Grid>
            </Box>
            <OCLogin />


            <Grid container>
              <Grid item xs={6} md={6}>
              </Grid>
              <Grid item xs={6} md={6}>
              </Grid>
            </Grid>
            {/* <Divider sx={{ my: 2 }}>OR</Divider> */}
          </Card>
        </Container>
        <PopUp />
        <Box
          sx={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            zIndex: 1000,
            textAlign: 'right',
            color: 'rgba(255, 255, 255, 0.7)',
            pointerEvents: 'none'
          }}
        >
          <Typography variant="caption" display="block">
            Frontend: {process.env.NEXT_PUBLIC_FRONTEND_VERSION}
          </Typography>
          <Typography variant="caption" display="block">
            One Connect Producer: {versions.producerVersion}
          </Typography>
          <Typography variant="caption" display="block">
            One Connect Consumer: {versions.consumerVersion}
          </Typography>
          <Typography variant="caption" display="block">
            Otel-bridge: {versions.sapOtelBridgeVersion}
          </Typography>
        </Box>
      </main >
    </>
  );
};

Login.getLayout = (page) => <GuestGuard>{page}</GuestGuard>;

export default Login;
