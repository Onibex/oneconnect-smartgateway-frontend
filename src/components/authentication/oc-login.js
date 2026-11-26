/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { storeTokens } from '../../lib/session';
import { useRouter } from 'next/router';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { Button, FormHelperText, TextField } from '@mui/material';
import { useMounted } from '../../hooks/use-mounted';
import {
  Grid,
  Typography,
  FormControlLabel,
  Checkbox,
  Link,
} from '@mui/material';
import NextLink from 'next/link';
import toast from 'react-hot-toast';
import * as React from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputLabel from '@mui/material/InputLabel';
import InputAdornment from '@mui/material/InputAdornment';
import FormControl from '@mui/material/FormControl';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { gtm } from '../../lib/gtm';
import { useTranslation } from 'react-i18next';

export const OCLogin = (props) => {
  const isMounted = useMounted();
  const router = useRouter();
  const { t } = useTranslation();
  const enableWorkspaceCreation = true;
  // Clean up passwords stored in the browser by previous versions
  localStorage.removeItem('password');
  const formik = useFormik({
    initialValues: {
      rfc: '',
      email: localStorage.getItem('rememberUser') == 'true' ? localStorage.getItem('email') : '',
      password: '',
      submit: null,
      passwordsha: '',
      rememberUser: localStorage.getItem('rememberUser') == 'true' ? true : false,
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .max(255)
        .required(t('This field is required'))
        .email(t('Must be a valid email')),
      password: Yup
        .string()
        .max(64)
        .required(t('This field is required')),
    }),
    onSubmit: async (values) => {
      localStorage.setItem('rememberUser', values.rememberUser);
      localStorage.setItem('email', localStorage.getItem('rememberUser') == 'true' ? values.email : '');
      // Password is never persisted to localStorage, even with "remember me" on.

      axios.post(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/auth/signin`, {
        username: values.email,
        password: values.password,
      }).then((response) => {
        storeTokens(response.data)
        sessionStorage.setItem('role', response.data.roles);
        const userRole = sessionStorage.getItem('role');
        const config = {
          headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
        };

        //temporal solution for admin
        if (userRole == "ROLE_USER_LICENSE" || userRole == "ROLE_ADMIN") {
          const adminOrUserUrl = userRole == 'ROLE_ADMIN' ? '/admin/users' : '/data-sync-hub'
          localStorage.setItem('email', values.email);
          localStorage.setItem('firstName', 'Admin');
          localStorage.setItem('lastName', '');
          let companyName = '';
          const emailParts = (values.email || "").split('@');
          if (emailParts.length === 2) {
            const domainParts = (emailParts[1] || "").split('.');
            if (domainParts.length >= 2) {
              companyName = domainParts[0];
              companyName = companyName.charAt(0).toUpperCase()
                + companyName.slice(1);
            }
          }
          localStorage.setItem('companyName', companyName);
          localStorage.setItem('phone', '0000000000');
          localStorage.setItem('userDismiss', '0');
          let returnUrl = '';
          localStorage.setItem('returnUrl', `/dashboard${adminOrUserUrl}`);
          returnUrl = localStorage.getItem('returnUrl');
          router.push(returnUrl);
          return;
        }

        axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/personaldetails`, config)
          .then(async (response) => {
            localStorage.setItem('email', values.email);
            localStorage.setItem('firstName', response.data.firstName)
            localStorage.setItem('lastName', response.data.lastName)
            localStorage.setItem('companyName', response.data.companyname)
            localStorage.setItem('phone', response.data.phone)
            localStorage.setItem('userDismiss', '0');
            axios.get(`${process.env.NEXT_PUBLIC_API_BASE}/cwc/configuration/getLastConfigurationItem`, config)
              .then(async (response) => {
                localStorage.setItem('webUpdateDate', response.data.configValue);
                sessionStorage.setItem('userWorkspacesNames', '');
                axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/workspace/company/${localStorage.getItem('email')}`, config)
                  .then(async (response) => {
                    if (response && response.data && response.data.length == 0) {
                      let returnUrl = '';
                      if (enableWorkspaceCreation) {
                        localStorage.setItem('returnUrl', `/dashboard/new-workspace`);
                        returnUrl = router.query.returnUrl || `/dashboard/new-workspace`;
                      } else {
                        localStorage.setItem('returnUrl', `/dashboard`);
                        returnUrl = `/dashboard`;
                      }
                      router.push(returnUrl);
                    } else {
                      var lastWorkspace = response.data[0].id
                      var topicPrefix = response.data[0].topicPrefix
                      let returnUrl = '';
                      localStorage.setItem('returnUrl', `/dashboard/id?workspaceId=${lastWorkspace}&workspaceName=${topicPrefix}`);
                      returnUrl = localStorage.getItem('returnUrl');
                      router.push(returnUrl);
                    }
                  }).catch((error) => {
                    toast.error(t('An error occurred: ') + error);
                  })
              }).catch((error) => {
                toast.error(t('An error occurred: ') + error);
              })
          }).catch((error) => {
            toast.error(t('An error occurred: ') + error);
          })
      }).catch((error) => {
        if (error.response) {
          switch (error.response.status) {
            case 401:
              toast.error(t('An error occurred: Incorrect email or password'));
              break;
            case 403:
              if (error.response.data?.code === 'PASSWORD_EXPIRED') {
                toast.error(t('Your password has expired. Please set a new one.'), { duration: 10000 });
                router.push('/authentication/password-recovery');
              } else {
                toast.error(t('An error occurred: Incorrect email or password'));
              }
              break;
            case 404:
              toast.error(t('An error occurred: Resource not found. Please check the URL or try again.'));
              break;
            case 500:
              toast.error(t(`An error occurred: ${error.response.data.message || 'Internal Server Error'}`));
              break;
            default:
              toast.error(t(`An error occurred: ${error.response.status} - ${error.response.statusText}`));
              break;
          }
        } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
          toast.error(t('An error occurred: Request timed out. Please try again.'));
        } else {
          toast.error(t('An error occurred: Please try again later.'));
          console.log(error);
        }
      });
    },
  });

  const [values, setValues] = React.useState({
    amount: '',
    password: '',
    weight: '',
    weightRange: '',
    showPassword: false,
  });
  const handleChange = (prop) => (event) => {
    setValues({ ...values, [prop]: event.target.value });
  };
  const handleClickShowPassword = () => {
    setValues({
      ...values,
      showPassword: !values.showPassword,
    });
  };
  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };
  useEffect(() => {
    if (localStorage.getItem('idLang') === null)
      localStorage.setItem('idLang', 1);
    gtm.push({ event: 'page_view' });
  }, []);

  const [width, setWidth] = useState(window.innerWidth);
  const [smallScreen, setSmallScreen] = useState(window.innerWidth);

  useEffect(() => {
    const updateWindowDimensions = () => {
      const newWidth = window.innerWidth;
      setWidth(newWidth);
    };
    window.addEventListener("resize", updateWindowDimensions);
    {
      width < 433 ?
        setSmallScreen('1') :
        setSmallScreen('0')
    }
    return () => window.removeEventListener("resize", updateWindowDimensions)
  }, [width]);

  return (
    <form noValidate onSubmit={formik.handleSubmit} {...props}>
      <TextField
        sx={{ mt: 4 }}
        autoFocus
        fullWidth
        error={Boolean(formik.touched.email && formik.errors.email)}
        helperText={formik.touched.email && formik.errors.email}
        onBlur={formik.handleBlur}
        onChange={formik.handleChange}
        margin='normal'
        label={t('Email address')}
        value={formik.values.email}
        type='text'
        name='email'
      />
      <FormControl sx={{ mt: 1.5 }} fullWidth>
        <InputLabel
          htmlFor='outlined-adornment-password'
          error={Boolean(formik.touched.password && formik.errors.password)}
          value={formik.values.password}
          name='password'
        >
          {t('Password')}
        </InputLabel>
        <OutlinedInput
          autoComplete="on"
          error={Boolean(formik.touched.password && formik.errors.password)}
          onBlur={formik.handleBlur}
          onChange={formik.handleChange}
          name='password'
          value={formik.values.password}
          type={values.showPassword ? 'text' : 'password'}
          id='outlined-adornment-password'
          endAdornment={
            <InputAdornment position='end'>
              <IconButton
                aria-label='toggle password visibility'
                onClick={handleClickShowPassword}
                onMouseDown={handleMouseDownPassword}
                edge='end'
              >
                {values.showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          }
          label={t('Password')}
        />
        {formik.errors.password && (
          <Box sx={{ mt: 0 }}>
            <FormHelperText error>{formik.errors.password}</FormHelperText>
          </Box>
        )}
      </FormControl>
      <div className="row">
        <div className="col-6">
          <FormControlLabel sx={{ mt: 1 }}
            control={
              <Checkbox
                checked={formik.values.rememberUser}
                value={formik.values.rememberUser}
                onChange={formik.handleChange}
                name='rememberUser'
              />
            }
            label={t('Remember me')}
          />
        </div>
        <div className="col-6">
          <NextLink href={`/authentication/password-recovery`} passHref>
            <Typography
              sx={{
                alignItems: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',

                mt: smallScreen == 1 ? 1 : 2,
                // 1,
                textAlign: 'right',
                color: '#5195c8',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              {t('Forgot password?')}
            </Typography>
          </NextLink>
        </div>
      </div>
      <Link
        style={{
          color: '#5195c8',
          fontWeight: 'bold',
          textDecoration: 'none',
        }}
        href={'/authentication/register'}
      >
        <Button
          fullWidth
          size='large'
          type='submit'
          variant='contained'
          sx={{
            textTransform: 'unset',
            margin: 'auto',
            height: '55px',
            backgroundColor: '#5195c8',
            color: 'white',
            marginTop: 1.3,
            '&:hover': {
              backgroundColor: '#2f67bd',
            },
          }}
        >
          {t('Continue')}
        </Button>
        <Button></Button>
      </Link>
    </form>
  );
};

