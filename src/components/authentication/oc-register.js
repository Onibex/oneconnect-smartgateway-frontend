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
import { useMounted } from '../../hooks/use-mounted';
import {
  Button,
  FormHelperText,
  TextField,
  Box,
  Typography,
} from '@mui/material';
import {
  Grid,
  List,
  ListItem
} from '@mui/material';
import IconButton from '@mui/material/IconButton';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputLabel from '@mui/material/InputLabel';
import InputAdornment from '@mui/material/InputAdornment';
import FormControl from '@mui/material/FormControl';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import * as React from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useEffect, useState, useCallback } from 'react';
import 'react-phone-input-2/lib/bootstrap.css';
import 'react-phone-input-2/lib/material.css';
import { useSettings } from '../../hooks/use-settings';

export const OCRegister = (props) => {
  const isMounted = useMounted();
  const router = useRouter();
  const { t } = useTranslation();
  const getBgValue = (settings) => ({
    theme: settings.theme,
  });
  const [theme, setTheme] = useState('');
  const { settings, saveSettings } = useSettings();
  const [bgValue, setBgValue] = useState(getBgValue(settings));
  const queryString = window.location.search;
  const params = new URLSearchParams(queryString);
  const param00 = params.get('id');
  if (!param00) { router.push('/') }
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [used, setUsed] = useState();
  const getRegisterData = useCallback(async () => {
    axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup/${param00}`)
      .then(async (response) => {
        setEmail(response.data.username);
        setCompanyName(response.data.companyname);
        setUsed(response.data.used);
      }).catch((error) => {
        toast.error(t("There was an error with access token") + '\n' + "Please contact support team [contact@onibex.com]" + '\n' + error);
        router.push('/')
      })
  }, [isMounted]);

  let error1 = false;
  let error2 = true;
  let error3 = true;
  useEffect(() => {
    setBgValue(getBgValue(settings));
  }, [settings]);
  useEffect(() => {
    getRegisterData();
  }, []);
  const handleSave = (field, value) => {
    setBgValue({
      ...bgValue,
      [field]: value,
    });

    {
      bgValue.theme === 'light' ?
        setTheme((bgValue.theme = 'dark'))
        : bgValue.theme === 'dark' ?
          setTheme((bgValue.theme = 'light'))
          : '';
    }

    saveSettings(bgValue);
    setTheme(bgValue.theme);
  };
  const formik = useFormik({
    initialValues: {
      passwordConfirm: '',
      password: '',
      submit: null,
    },
    validationSchema: Yup.object({
      // Same policy as the backend (oneconnect-auth PasswordPolicyService)
      password: Yup.string()
        .required(t('This field is required'))
        .min(12, t('At least 12 characters'))
        .max(64)
        .matches(/[A-Z]/, t('At least 1 uppercase letter, 1 lowercase letter and 1 number'))
        .matches(/[a-z]/, t('At least 1 uppercase letter, 1 lowercase letter and 1 number'))
        .matches(/[0-9]/, t('At least 1 uppercase letter, 1 lowercase letter and 1 number'))
        .matches(/[^A-Za-z0-9]/, t('At least 1 special character (e.g. !@#$/*&Ñ)')),
      passwordConfirm: Yup.string()
        .oneOf([Yup.ref('password'), null], t('Passwords must match'))
        .required(t('This field is required')),
    }),
    onSubmit: async (values) => {
      const error = '';
      const id = -1;

      axios.post(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup/postsignup`, {
        id: param00,
        password: values.password,
      }).then((response) => {
        localStorage.setItem('showAs', 'null');
        localStorage.setItem('email', email);
        localStorage.setItem('companyName', companyName);
        localStorage.setItem('confirmed', used);
        localStorage.setItem('userDismiss', '0');
        axios.post(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/auth/signin`, {
          username: email,
          password: values.password,
        }).then(async (response) => {
          storeTokens(response.data)
          sessionStorage.setItem('role', response.data.roles)
          const config = {
            headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
          };
          axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/personaldetails`, config)
            .then(async (response) => {
              localStorage.setItem('firstName', response.data.firstName)
              localStorage.setItem('lastName', response.data.lastName)
              localStorage.setItem('phone', response.data.phone)

              axios.get(`${process.env.NEXT_PUBLIC_API_BASE}/cwc/configuration/getLastConfigurationItem`, config)
                .then(async (response) => {
                  localStorage.setItem('webUpdateDate', response.data.configValue);
                  sessionStorage.setItem('userWorkspacesNames', '');
                  let defaultReturnUrl = '/dashboard/new-workspace';
                  localStorage.setItem('returnUrl', defaultReturnUrl);
                  const returnUrl = router.query.returnUrl || defaultReturnUrl;
                  router.push(returnUrl);
                }).catch((error) => {
                  toast.error(t('An error occurred: ') + error);
                });
            }).catch((error) => {
              toast.error(t('An error occurred: ') + error);
            });
        }).catch((error) => {
          toast.error(t('An error occurred: ') + error);
        });
      }).catch((error) => {
        toast.error(t('An error occurred: ') + error);
      });
    }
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
  if (formik.values.password.length < 12) {
    error1 = true
  }
  if (/[^A-Za-z0-9]/.test(formik.values.password)) {
    error2 = false
  }
  if (/[A-Z]/.test(formik.values.password) && /[a-z]/.test(formik.values.password) && /[0-9]/.test(formik.values.password)) {
    error3 = false
  }
  return (
    <form noValidate onSubmit={formik.handleSubmit} {...props}>
      <Grid container
        spacing={3}>
        <Grid item
          md={12}
          xs={12} sx={{ mt: 4 }}>
          <TextField
            fullWidth
            disabled
            error={Boolean(formik.touched.email && formik.errors.email)}
            helperText={formik.touched.email && formik.errors.email}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            value={email}
            label={t('Email address')}
            name='email'
          />
        </Grid>
        <Grid item
          md={12}
          xs={12}>
          <FormControl fullWidth variant='outlined'>
            <InputLabel
              htmlFor='outlined-adornment-password'
              error={formik.values.password.length < 12 ? true : Boolean(formik.touched.password && formik.errors.password)}
              value={formik.values.password}
              label={t('Contraseña')}
              name='password'
            >
              {t('Password')}
            </InputLabel>
            <OutlinedInput
              autoComplete="on"
              fullWidth
              error={formik.values.password.length < 12 ? true : Boolean(formik.touched.password && formik.errors.password)}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              value={formik.values.password}
              type={values.showPassword ? 'text' : 'password'}
              name='password'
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
              label={'Password'}
            />
            {formik.values.password == '' ?
              <FormHelperText error>{formik.errors.password}</FormHelperText>
              :
              ''
            }
          </FormControl>
        </Grid>
        <Grid item
          md={12}
          xs={12}>
          <List
            sx={{
              listStyleType: 'disc',
              pl: 2.5,
              '& .MuiListItem-root': {
                display: 'list-item',
              },
            }}>
            <ListItem>
              <Typography
                color={error1 ? 'error' : 'neutral.400'}
                style={{
                  fontSize: '15px',
                  marginTop: -25,
                  marginLeft: -15,
                  textAlign: 'left',
                }}
              >
                {t('At least 12 characters')}
              </Typography>
            </ListItem>
            <ListItem>
              <Typography
                color={error2 ? 'error' : 'neutral.400'}
                style={{
                  fontSize: '15px',
                  marginTop: -15,
                  marginLeft: -15,
                  textAlign: 'left',
                }}
              >
                {t('At least 1 special character (e.g. !@#$/*&Ñ)')}
              </Typography>
            </ListItem>
            <ListItem>
              <Typography
                color={error3 ? 'error' : 'neutral.400'}
                style={{
                  fontSize: '15px',
                  marginTop: -15,
                  marginLeft: -15,
                  textAlign: 'left',
                }}
              >
                {t('At least 1 uppercase letter, 1 lowercase letter and 1 number')}
              </Typography>
            </ListItem>
          </List>
          <Grid item
            md={12}
            xs={12}>
            <TextField
              autoComplete="on"
              fullWidth
              error={Boolean(formik.touched.passwordConfirm && formik.errors.passwordConfirm)}
              helperText={formik.touched.passwordConfirm && formik.errors.passwordConfirm}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              value={formik.values.passwordConfirm}
              type='password'
              style={{
                marginTop: 5,
              }}
              label={t('Confirm password')}
              name='passwordConfirm'
            />
            {formik.errors.submit && (
              <Box sx={{ mt: 3 }}>
                <FormHelperText error>{formik.errors.submit}</FormHelperText>
              </Box>
            )}
          </Grid>
        </Grid>
      </Grid>
      <Box>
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
            color: 'white',
            marginTop: 2.5,
          }}
        >
          {t('Continue')}
        </Button>
      </Box>
    </form >
  );
};