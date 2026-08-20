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
import {
  Box,
  Card,
  Container,
  Typography
} from '@mui/material';
import { GuestGuard } from '../../../components/authentication/guest-guard';
import { OCRegister } from '../../../components/authentication/oc-register';
import { gtm } from '../../../lib/gtm';
import { Grid } from '@mui/material';
import { useSettings } from '../../../hooks/use-settings';
import { useTranslation } from 'react-i18next';
import { PopUp } from '../../../components/popup';
import Head from 'next/head';
import NextLink from 'next/link';

const Register = () => {
  const getValues = (settings) => ({
    theme: settings.theme,
  });
  const { t } = useTranslation();
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));

  useEffect(() => {
    setValues(getValues(settings));
    gtm.push({ event: 'page_view' });
  }, [settings]);

  return (
    <>
      <Head>
        <title>Register | One Connect</title>
      </Head>
      <main style={{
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
            }}>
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
                  width: '70%'
                }}
              >
                <NextLink href='/' passHref>
                    <img
                      src={
                        values.theme === 'light'
                          ? '/static/oneConnectLogo/light/logo-oneconnect.png'
                          : '/static/oneConnectLogo/light/logo-oneconnect.png'
                      }
                      style={{ width: '100%', height: '100%' }}
                    />            
                </NextLink>
              </Grid>
            </Box>
            <Grid item xs={12} md={12}
              style={{
                marginTop: '8px'
              }}
            >
              <Typography
                textAlign='center'
                color='textSecondary'
                style={{
                  fontWeight: 'normal',
                  fontSize: '30px'
                }}
              >
                {t('Welcome to Onibex')}
              </Typography>
            </Grid>
            <Grid item xs={12} md={12}
              style={{
                marginTop: '8px'
              }}
            >
              <Typography
                mt={1}
                textAlign='center'
                color='textSecondary'
                style={{
                  fontWeight: 'normal',
                  fontSize: '17px'
                }}
              >
                {t('Create your free account')}
              </Typography>
            </Grid>
            <OCRegister />
            <Grid container>
              <Grid item sm={6} md={6}>
                <Typography
                  color='neutral.400'
                  style={{
                    marginTop: 15,
                    whiteSpace: 'nowrap',
                    textAlign: 'left',
                    fontWeight: '600',
                  }}
                >
                  {t('Already have an account?')}
                </Typography>
              </Grid>
              <Grid item sm={6} md={6}>
                <NextLink
                  href={`/authentication/login`}
                  passHref
                >
                  <Typography
                    style={{
                      marginTop: 15,
                      whiteSpace: 'nowrap',
                      textAlign: 'left',
                      color: '#5195c8',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    {t('LOG IN')}
                  </Typography>
                </NextLink>
              </Grid>
            </Grid>
            {/* TODO: GOOGLE AND MICROSOFT SIGN IN */}
            {/* <Divider sx={{ my: 2 }}>OR</Divider> */}
          </Card>
        </Container>
      </main >
      <PopUp />
    </>
  );
};

Register.getLayout = (page) => <GuestGuard>{page}</GuestGuard>;

export default Register;
