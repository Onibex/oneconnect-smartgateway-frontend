/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import {
  useEffect,
  useState
} from 'react';
import Head from 'next/head';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import {
  Box,
  Card,
  Container,
  Grid,
  Typography
} from '@mui/material';
import { GuestGuard } from '../../components/authentication/guest-guard';
import { OCPasswordReset } from '../../components/authentication/oc-password-reset';
import { gtm } from '../../lib/gtm';
import { useSettings } from '../../hooks/use-settings';
import { PopUp } from '../../components/popup';
import { useTranslation } from 'react-i18next';

const PasswordReset = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const getValues = (settings) => ({
    theme: settings.theme,
  });
  const [theme, setTheme] = useState('');
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    setValues(getValues(settings));
  }, [settings]);

  return (
    <>
      <Head>
        <title>Password Reset | One Connect</title>
      </Head>
      <main style={{
        background: "linear-gradient(to right, #2D4975, #3680C0)"
      }}>
        <Container
          maxWidth='sm'
          sx={{
            minHeight: '100vh',
            py: {
              xs: '60px',
              md: '60px',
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
              <Grid item xs={12} md={12}
                style={{
                  width: '20%'
                }}
              >
                <NextLink href='/' passHref>
                    <img
                      src={
                        values.theme === 'light'
                          ? '/static/onibexLogo/light/OnibexLightIsologo.png'
                          : '/static/onibexLogo/dark/OnibexDarkIsologo.png'
                      }
                      style={{
                        width: '100%',
                        height: '100%'
                      }}
                    />
                </NextLink>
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
                  {t('Recovery password')}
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
                  {t('Reset your account')}
                </Typography>
              </Grid>
            </Box>
            <OCPasswordReset />
          </Card>
        </Container>
      </main >
      <PopUp />
    </>
  );
};

PasswordReset.getLayout = (page) => <GuestGuard>{page}</GuestGuard>;

export default PasswordReset;
