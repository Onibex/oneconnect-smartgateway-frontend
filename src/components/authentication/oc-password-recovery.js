/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { useRouter } from 'next/router';
import { useFormik } from 'formik';
import {
  Grid,
  Button,
  TextField,
  Box,
  Typography
} from '@mui/material';
import { useMounted } from '../../hooks/use-mounted';
import { useTranslation } from 'react-i18next';
import * as Yup from 'yup';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useSettings } from '../../hooks/use-settings';
import { gtm } from '../../lib/gtm';

export const OCPasswordRecovery = (props) => {
  const { t } = useTranslation();
  const isMounted = useMounted();
  const router = useRouter();
  const [emailSent, setEmailSent] = useState(false);
  const getValues = (settings) => ({
    theme: settings.theme,
  });
  const [theme, setTheme] = useState('');
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));

  useEffect(() => {
    setValues(getValues(settings));
    gtm.push({ event: 'page_view' });
  }, [settings]);

  const formik = useFormik({
    initialValues: {
      email: '',
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .max(255)
        .required(t('This field is required')),
    }),
    onSubmit: async (values) => {
      axios.post(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/changepassword/request`, {
        username: formik.values.email,
      }).then((res) => {
        setEmailSent(true)
      }).catch((error) => {
        toast.error(t('An error occurred: User not found'));
      });
    },
  });

  return (
    !emailSent ?
      <form noValidate onSubmit={formik.handleSubmit} {...props}>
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
              {t('We will send you an email with your recovery password')}
            </Typography>
          </Grid>
        </Box>
        <Grid item xs={12} md={12}>
          <TextField
            autoFocus
            fullWidth
            sx={{ mt: 4 }}
            error={Boolean(formik.touched.email && formik.errors.email)}
            helperText={formik.touched.email && formik.errors.email}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            label={t('Email address')}
            value={formik.values.email}
            type='email'
            name='email'
          />
        </Grid>
        <Grid item xs={12} md={12}>
          <Button
            disabled={formik.isSubmitting}
            fullWidth
            size='large'
            type='submit'
            variant='contained'
            sx={{
              textTransform: 'unset',
              height: '55px',
              backgroundColor: '#5195c8',
              '&:hover': {
                backgroundColor: '#2f67bd',
                color: 'white',
              },
              cursor: 'pointer',
              marginTop: 3,
            }}
          >
            {t('Recover account')}
          </Button>
        </Grid>
      </form>
      :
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
                    ? '/static/SendData.png'
                    : '/static/SendData.png'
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
            marginTop: '20px'
          }}
        >
          <Typography
            color='textSecondary'
            style={{
              fontWeight: 'normal',
              fontSize: '17px'
            }}
          >
            {t('We have sent a recovery email. Please, check your spam folder in case you cannot find it.')}
          </Typography>
        </Grid>
      </Box>
  );
};
