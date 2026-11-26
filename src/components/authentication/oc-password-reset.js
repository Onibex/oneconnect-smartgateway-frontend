/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { useRef, useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import {
  Grid,
  List,
  ListItem,
  Box,
  Button,
  FormHelperText,
  TextField,
  Typography,
} from '@mui/material';
import { useMounted } from '../../hooks/use-mounted';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import IconButton from '@mui/material/IconButton';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputLabel from '@mui/material/InputLabel';
import InputAdornment from '@mui/material/InputAdornment';
import FormControl from '@mui/material/FormControl';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import * as React from 'react';

export const OCPasswordReset = (props, { route }) => {
  const { t } = useTranslation();
  const isMounted = useMounted();
  const router = useRouter();
  const itemsRef = useRef([]);
  const [idUser, setIdUser] = useState('0');
  const [password, setPassword] = useState('');
  const queryString = window.location.search;
  const params = new URLSearchParams(queryString);
  const param00 = params.get('id');
  let error1 = false;
  let error2 = true;
  let error3 = true;

  useEffect(() => {
    if (!param00) {
      toast.error(t("The was an error with access token") + '\n' + "Please contact support team [contact@onibex.com]");
      router.push('/authentication/password-recovery')
    }
  }, []);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      password: password,
      passwordConfirm: '',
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
    onSubmit: async () => {
      axios.post(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/changepassword/process`, {
        id: param00,
        password: formik.values.password,
      }).then((response) => {
        toast.success(response.data);
        router.push('/');
      }).catch((error) => {
        if (error.response.status == 401) {
          toast(t('Token has expired. Please try again'), {
            icon: '⌛',
            duration: 10000
          });
          router.push('/authentication/password-recovery');
        } else {
          // Password policy errors from the backend (e.g. reused password) come as a list
          const data = error.response?.data;
          toast.error(data?.errors ? data.errors.join('\n') : t('An error occurred: ') + error + '\n' + data, { duration: 10000 });
        }
      }
      );
    },
  });

  if (formik.values.password.length < 12) {
    error1 = true
  }
  if (/[^A-Za-z0-9]/.test(formik.values.password)) {
    error2 = false
  }
  if (/[A-Z]/.test(formik.values.password) && /[a-z]/.test(formik.values.password) && /[0-9]/.test(formik.values.password)) {
    error3 = false
  }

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

  return (
    <form noValidate onSubmit={formik.handleSubmit} {...props}>
      <Grid container
        spacing={3}>
        <Grid item
          md={12}
          xs={12}>
          <FormControl
            sx={{
              mt: 3
            }}
            fullWidth
            variant='outlined'>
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
        </Grid>

        <Grid item
          md={12}
          xs={12}>
          <TextField
            fullWidth
            error={Boolean(formik.touched.passwordConfirm && formik.errors.passwordConfirm)}
            helperText={formik.touched.passwordConfirm && formik.errors.passwordConfirm}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            value={formik.values.passwordConfirm}
            type='password'
            style={{
              marginTop: -15,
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
        <Grid item
          md={12}
          xs={12}>
          <Button
            fullWidth
            type='submit'
            variant='contained'
            sx={{
              textTransform: 'unset',
              margin: 'auto',
              height: '55px',
              backgroundColor: '#5195c8',
              '&:hover': {
                backgroundColor: '#2f67bd',
              },
            }}
          >
            <Typography
              style={{
                fontWeight: 'bold',
              }}
            >
              {t('Reset password')}
            </Typography>
          </Button>
        </Grid>
      </Grid>
    </form>
  );
};
