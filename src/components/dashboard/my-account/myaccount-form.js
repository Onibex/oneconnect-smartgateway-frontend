/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  Typography,
  FormHelperText,
} from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import { gtm } from '../../../lib/gtm';
import axios from 'axios';
import { useMounted } from '../../../hooks/use-mounted';
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import React from 'react';
import { sha256 } from 'js-sha256';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import IconButton from '@mui/material/IconButton';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputLabel from '@mui/material/InputLabel';
import InputAdornment from '@mui/material/InputAdornment';
import FormControl from '@mui/material/FormControl';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { Dialog, DialogContent, DialogActions } from '@mui/material';
import 'react-phone-input-2/lib/material.css';
import { useSettings } from '../../../hooks/use-settings';

export const MyAccountForm = (props) => {
  const router = useRouter();
  const { t } = useTranslation();
  const isMounted = useMounted();
  const [idUser, setIdUser] = useState(localStorage.getItem('idUser'));
  const [picture, setPicture] = useState(localStorage.getItem('profilePicture'));
  const [pictureO, setPictureO] = useState(localStorage.getItem('profilePicture'));
  const [email, setEmail] = useState(localStorage.getItem('email'));
  const [emailO, setEmailO] = useState(localStorage.getItem('email'));
  const [passwd, setPasswd] = useState('');
  const [code, setCode] = useState('');
  const [fileName, setFileName] = useState('');
  const [changePassword, setChangePassword] = useState(false);
  const [verifiedCode, setVerifiedCode] = useState(false);
  const [confirmDialogC, setConfirmDialogC] = useState({
    isOpen: false,
    title: '',
    subtitle: '',
  });
  const getBgValue = (settings) => ({
    theme: settings.theme,
  });
  const [theme, setTheme] = useState('');
  const { settings, saveSettings } = useSettings();
  const [bgValue, setBgValue] = useState(getBgValue(settings));

  useEffect(() => {
    setBgValue(getBgValue(settings));
  }, [settings]);
  const handleSave = (field, value) => {
    setBgValue({
      ...bgValue,
      [field]: value,
    });
    {
      bgValue.theme === 'light'
        ? setTheme((bgValue.theme = 'dark'))
        : bgValue.theme === 'dark'
          ? setTheme((bgValue.theme = 'light'))
          : '';
    }
    saveSettings(bgValue);
    setTheme(bgValue.theme);
  };
  // const getDataAccount = useCallback(async () => {
  //   try {
  //     const data = await axios.get(`${localStorage.getItem('apiBase')}/cwc/user/${localStorage.getItem('idUser')}`);
  //     if (isMounted()) {
  //       setIdUser(data.data.id);
  //       setPicture(data.data.image);
  //       setPictureO(data.data.image);
  //       setEmail(data.data.email);
  //       setEmailO(data.data.email);
  //       formik.values.email = data.data.email;
  //     }
  //   } catch (error) {
  //     toast.error(t('An error occurred: ') + error);
  //   }
  // }, [isMounted]);
  useEffect(() => {
    // getDataAccount();
    gtm.push({ event: 'page_view' });
  }, []);
  const fileSelectedHandler = (event) => {
    //console.log(event.target.files[0]);
  };
  const hiddenFileInput = React.useRef(null);
  const handleClick = (event) => {
    hiddenFileInput.current.click();
  };
  const handleChange = (event) => {
    const fileUploaded = event.target.files[0];
    props.handleFile(fileUploaded);
  };
  const handleFileRead = async (event) => {
    const file = event.target.files[0];
    setFileName(event.target.files[0].name);
    const base64 = await convertBase64(file);
    setPicture(base64);
  };
  const convertBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const fileReader = new FileReader();
      fileReader.readAsDataURL(file);
      fileReader.onload = () => {
        resolve(fileReader.result);
      };
      fileReader.onerror = (error) => {
        reject(error);
      };
    });
  };
  const formik = useFormik({
    initialValues: {
      idUser: idUser,
      picture: picture,
      email: email,
      passwd: passwd,
      validatePasswd: '',
      code: code,
    },
    validationSchema: Yup.object({
      email: Yup
        .string()
        .email(t('Must be a valid email'))
        .max(255)
        .required(t('This field is required')),
      passwd:
        verifiedCode === true
          ? Yup.string()
            .required(t('Password is required'))
            .min(10, t('Minimum amount 10 characters'))
            .max(40)
            .matches(/^[\w\s-]+$/, t('Not special characters (e.g. !@#$/*&Ñ)'))
          : Yup.string(),
      validatePasswd:
        verifiedCode === true
          ? Yup.string().oneOf([Yup.ref('passwd'), null], t('Passwords must match'))
          : Yup.string(),
      picture: Yup.string().max(255),
      code: Yup.string().max(6),
    }),
    onSubmit: async (values) => {
      axios.put(`${localStorage.getItem('apiBase')}/api/user`, {
        idUser,
        email,
        passwd: sha256(passwd),
        picture,
      }).then((res) => {
        // console.log("res: ", res);
        if (res.data[0] != undefined && res.data[0][0].error != undefined) {
          toast.error(res.data[0][0].error);
        } else {
          localStorage.setItem('profilePicture', res.data.picture);
          toast.success(t('Data modified successfully.'));
          // document.location.reload(true);
        }
      },
        (error) => {
          toast.error(t('An error occurred: ') + error);
        }
      );
    },
  });

  const sendCode = useCallback(async () => {
    // toast.success(t('An email has been sent with a password change code'));
    // const token = Math.floor(Math.random() * 100000) + 900000;
    // axios.post(`${localStorage.getItem('apiBase')}/api/email/account`, {
    //   to: formik.values.email,
    //   from: {
    //     email: 'contact@onibex.com',
    //     name: 'One Connect',
    //   },
    //   subject: 'Verification code',
    //   html: `<p>The verification code for your One Connect account is: ${token}</p>`,
    // });
    // axios.post(`${localStorage.getItem('apiBase')}/api/verifyAccount`, {
    //   email: email,
    //   code: token,
    // });
    setChangePassword(true);
  });
  const verifyCode = async () => {
    if (code === '') {
      toast.error(t('The code is required'));
    } else {
      try {
        const data = await axios.get(`${localStorage.getItem('apiBase')}/api/verifyAccount?code=${code}&email=${formik.values.email}`
        );
        if (isMounted()) {
          if (data.data[0].length !== 0) {
            setVerifiedCode(true);
          } else {
            toast.error(t('The entered code is incorrect'));
          }
        }
      } catch (error) {
        toast.error(t('An error occurred: ') + error);
      }
    }
  };
  const [values, setValues] = React.useState({
    amount: '',
    password: '',
    passwd: '',
    weight: '',
    weightRange: '',
    showPassword: false,
  });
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
    <form onSubmit={formik.handleSubmit} {...props}>
      <Card>
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={3} md={3}>
              <TextField
                disabled
                fullWidth
                error={Boolean(formik.touched.email && formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                onBlur={formik.handleBlur}
                onChange={(e) => {
                  formik.handleChange(e);
                  setEmail(e.target.value);
                }}
                value={email}
                type='email'
                label={t('Email address')}
                name='email'
              />
            </Grid>
            <Grid item xs={3} md={3}>
              {changePassword === true ? (
                <Button
                  sx={{
                    m: 0,
                    textTransform: 'unset',
                    height: '55px',
                    color: '#5195c8',
                    borderColor: '#5195c8',
                  }}
                  variant='outlined'
                  fullWidth
                  onClick={() => sendCode()}
                  disabled={verifiedCode === true ? true : false}
                >
                  {t('Reesend code')}
                </Button>
              ) : (
                <Button
                  // disabled
                  sx={{
                    m: 0,
                    textTransform: 'unset',
                    height: '55px',
                    color: '#5195c8',
                    borderColor: '#5195c8',
                  }}
                  variant='outlined'
                  fullWidth
                  // onClick={() => sendCode()}
                  onClick={() => router.push('/authentication/password-recovery')}
                >
                  {t('Change password')}
                </Button>
              )}
            </Grid>

            {changePassword === true ? (
              <>
                {verifiedCode === false ? (
                  <Grid item xs={3} md={3}>
                    <TextField
                      fullWidth
                      error={Boolean(formik.touched.code && formik.errors.code)}
                      helperText={formik.touched.code && formik.errors.code}
                      onBlur={formik.handleBlur}
                      onChange={(e) => {
                        formik.handleChange(e);
                        setCode(e.target.value);
                      }}
                      value={code}
                      label={t('Verification Code')}
                      name='code'
                      type='text'
                    />
                  </Grid>
                ) : (
                  ''
                )}
                {verifiedCode === false ? (
                  <Grid item xs={3} md={3}>
                    <Button
                      sx={{
                        m: 0,
                        textTransform: 'unset',
                        height: '55px',
                        '&:hover': {
                          backgroundColor: '#2f67bd',
                          color: 'white',
                        },
                        borderColor: '#5195c8',
                      }}
                      variant='contained'
                      fullWidth
                      onClick={() => verifyCode()}
                    >
                      {t('Verify code')}
                    </Button>
                  </Grid>
                ) : (
                  ''
                )}
                {verifiedCode === true ? (
                  <>
                    <Grid item xs={3} md={3}>
                      <FormControl fullWidth variant='outlined'>
                        <InputLabel
                          htmlFor='outlined-adornment-password'
                          error={Boolean(
                            formik.touched.passwd && formik.errors.passwd
                          )}
                          value={formik.values.passwd}
                          label={t('Password')}
                          margin='dense'
                          name='passwd'
                        >
                          {t('New Password')}
                        </InputLabel>
                        <OutlinedInput
                          fullWidth
                          error={Boolean(
                            formik.touched.passwd && formik.errors.passwd
                          )}
                          onBlur={formik.handleBlur}
                          onChange={(e) => {
                            formik.handleChange(e);
                            setPasswd(e.target.value);
                          }}
                          value={formik.values.passwd}
                          type={values.showPassword ? 'text' : 'password'}
                          name='passwd'
                          id='outlined-adornment-password'
                          endAdornment={
                            <InputAdornment position='end'>
                              <IconButton
                                aria-label='toggle password visibility'
                                onClick={handleClickShowPassword}
                                onMouseDown={handleMouseDownPassword}
                                edge='end'
                              >
                                {values.showPassword ? (
                                  <VisibilityOff />
                                ) : (
                                  <Visibility />
                                )}
                              </IconButton>
                            </InputAdornment>
                          }
                          label={'New Password'}
                        />
                        {formik.errors.passwd && (
                          <Box sx={{ mt: 0 }}>
                            <FormHelperText error>
                              {formik.errors.passwd}
                            </FormHelperText>
                          </Box>
                        )}
                      </FormControl>
                    </Grid>
                    <Grid item xs={3} md={3}>
                      <TextField
                        fullWidth
                        error={Boolean(
                          formik.touched.validatePasswd &&
                          formik.errors.validatePasswd
                        )}
                        helperText={
                          formik.touched.validatePasswd &&
                          formik.errors.validatePasswd
                        }
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        label={t('Confirm password')}
                        name='validatePasswd'
                        type='password'
                      />
                    </Grid>
                  </>
                ) : (
                  ''
                )}
              </>
            ) : (
              ''
            )}

            {/* <Grid item md={6} xs={6}>
              <FormControl
                variant='outlined'
                fullWidth
                type='file'
                inputprops={{
                  accept:
                    'image/*, .xlsx, .xls, .csv, .pdf, .pptx, .pptm, .ppt',
                }}
                required
              >
                <InputLabel>{t('Attach Picture')}</InputLabel>
                {picture === null ? (
                  <OutlinedInput
                    disabled
                    label={'Attach Picture'}
                    inputProps={{ readOnly: true }}
                    value={fileName}
                    endAdornment={
                      <InputAdornment position='end'>
                        <Button
                          disabled
                          variant='contained'
                          color='inherit'
                          onClick={handleClick}
                          onChange={(e) => handleFileRead(e)}
                        >
                          {t('Attach')}
                        </Button>
                        <input
                          inputProps={{ accept: 'image/*' }}
                          name='picture'
                          type='file'
                          onClick={fileSelectedHandler}
                          ref={hiddenFileInput}
                          onChange={(e) => handleFileRead(e)}
                          style={{
                            display: 'none',
                          }}
                        />
                      </InputAdornment>
                    }
                  />
                ) : (
                  <OutlinedInput
                    disabled
                    label={'Attach Picture'}
                    inputProps={{ readOnly: true }}
                    value={fileName}
                    endAdornment={
                      <InputAdornment position='end'>
                        <Button
                          disabled
                          variant='contained'
                          color='inherit'
                          onClick={handleClick}
                          onChange={(e) => handleFileRead(e)}
                        >
                          {t('Attach')}
                        </Button>
                        <input
                          inputprops={{
                            accept:
                              'image/*, .xlsx, .xls, .csv, .pdf, .pptx, .pptm, .ppt',
                          }}
                          name='picture'
                          type='file'
                          onClick={fileSelectedHandler}
                          ref={hiddenFileInput}
                          onChange={(e) => handleFileRead(e)}
                          style={{
                            display: 'none',
                          }}
                        />
                      </InputAdornment>
                    }
                  />
                )}
              </FormControl>
            </Grid> */}
          </Grid>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              mx: -1,
              mb: -1,
              mt: 3,
            }}
          >
            <Typography
              sx={{
                m: 1,
                mr: 'auto',
              }}
            ></Typography>
            {
              emailO !== email ||
                pictureO !== picture ? (
                <Button
                  sx={{
                    m: 1,
                    height: '50px',
                    borderColor: '#5195c8',
                    color: '#5195c8',
                  }}
                  variant='outlined'
                  onClick={() => {
                    setConfirmDialogC({
                      isOpen: true,
                    });
                  }}
                >
                  {t('Cancel')}
                </Button>
              ) : (
                <NextLink href='/dashboard'>
                  <Button
                    sx={{
                      m: 1,
                      height: '50px',
                      borderColor: '#5195c8',
                      color: '#5195c8',
                    }}
                    variant='outlined'
                  >
                    {t('Cancel')}
                  </Button>
                </NextLink>
              )}

            <Dialog open={confirmDialogC.isOpen}>
              <DialogContent sx={{ ml: 2.5, mr: 2.5 }}>
                <Typography variant='h6' mt={1}>
                  {t('Are you sure to get out of this view?')}
                </Typography>
                <Typography variant='subtitle1' mt={1}>
                  {t('Current data progress will be cleared')}
                </Typography>
              </DialogContent>

              <DialogActions sx={{ mb: 2, mr: 2 }}>
                <Button
                  variant='outlined'
                  onClick={() => {
                    setConfirmDialogC({
                      isOpen: false,
                    });
                  }}
                >
                  {t('Cancel')}
                </Button>
                <NextLink href='/dashboard'>
                  <Button
                    id={2}
                    sx={{
                      backgroundColor: '#5195c8',
                      '&:hover': {
                        backgroundColor: '#2f67bd',
                        color: 'white',
                      },
                    }}
                    variant='contained'
                  >
                    {t('Exit')}
                  </Button>
                </NextLink>
              </DialogActions>
            </Dialog>
            {/* <Button
              sx={{
                m: 1,
                textTransform: 'unset',
                height: '50px',
                backgroundColor: '#5195c8',
                '&:hover': {
                  backgroundColor: '#2f67bd',
                  color: 'white',
                },
                color: 'white',
              }}
              type='submit'
              variant='contained'
            >
              {t('Update')}
            </Button> */}
          </Box>
        </CardContent>
      </Card>
    </form>
  );
};
