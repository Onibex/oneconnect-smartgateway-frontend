/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import * as React from 'react';
import _ from 'lodash';
import { descargarArchivoTXT } from './DownloadFiles';
import {
  Button,
  TextField,
  Typography,
  Box,
  FormHelperText,
  MenuItem
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useState, useEffect, useCallback } from 'react';
import { gtm } from '../../../../lib/gtm';
import { useMounted } from '../../../../hooks/use-mounted';
import toast from "react-hot-toast";
import axios from 'axios';
import { nanoid } from 'nanoid'
import FormControl from '@mui/material/FormControl';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import { Download as DownloadIcon } from '../../../../icons/download';
import Tooltip from '@mui/material/Tooltip';
import { handleLogout } from '../../../../functions/logout';
import { useRouter } from 'next/router';

export const CreateWorkspace = (props) => {
  const router = useRouter();
  const { t } = useTranslation();
  const isMounted = useMounted();
  const config = {
    headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
  };
  const getEnvironmentCombo = useCallback(async () => {
    axios.get(`${process.env.NEXT_PUBLIC_API_BASE}/cwc/sap-env-catalog`, config)
      .then(async (response) => {
        setEnvironment(response.data);
      }).catch((error) => {
        if (error.response.status == 401) {
          toast(t('Token has expired. Please log in again'), {
            icon: '⌛',
            duration: 10000
          });
          handleLogout()
          router.push('/');
        } else {
          toast.error(t('An error occurred: ') + error);
        }
      })
  }, [isMounted]);

  const [environmentCombo, setEnvironment] = useState([]);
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
  function randomSpecialChar() {
    const specialCharacters = "!@#$%^&*()_+-=[]{}|,.<>?"; 
    const randomIndex = Math.floor(Math.random() * specialCharacters.length);
    return specialCharacters.charAt(randomIndex);
}

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    getEnvironmentCombo();
    // returnFormValues();
  }, []);

  const handleSubmitDownloadTxt = (e) => {
    let contenidoTexto;
    if (props.formik.values.password == '') {
      contenidoTexto = e.target.value
    } else {
      contenidoTexto = props.formik.values.password
    }

    if (contenidoTexto.length == 0 || contenidoTexto == '' || contenidoTexto == null || contenidoTexto == undefined) {
      return toast.error(t("Please set a valid Password"));
    } else {
      const fileName = 'One Connect PASSWORD.txt';
      return descargarArchivoTXT(contenidoTexto, fileName);
    }
  };

  return (
    <form>
      <div className='row'>
        <div className='col-lg'>
          <Typography
            sx={{
              mt: 3,
              mb: 2,
              fontWeight: '600',
            }}
          >
            {t('Create SAP Link')}
          </Typography>
          <Typography
            sx={{
              mb: 2.5
            }}
          >
            {t('The SAP Link generates a One Connect end point for data coming from a specific SAP environment.')}
          </Typography>
        </div>
      </div>
      <div className='row'>
        <div className='col-lg'>
          <TextField
            fullWidth
            error={Boolean(props.formik.touched.topicPrefix && props.formik.errors.topicPrefix)}
            helperText={props.formik.touched.topicPrefix && props.formik.errors.topicPrefix}
            onChange={(e) => {
              props.formik.handleChange(e);
            }}
            // value={topicPrefix.trim()}
            value={props.formik.values.topicPrefix.trim()}
            label={t('SAP Link Name (Topic Prefix)')}
            name='topicPrefix'
            type='text'
            sx={{
              mt: 3,
            }}
          />
        </div>
        <div className='col-lg'>
          <TextField
            fullWidth
            error={Boolean(props.formik.touched.sapEnv && props.formik.errors.sapEnv)}
            helperText={props.formik.touched.sapEnv && props.formik.errors.sapEnv}
            onChange={(e) => { props.formik.handleChange(e); }}
            // value={sapEnv}
            value={props.formik.values.sapEnv}
            label={t('SAP Environment')}
            name='sapEnv'
            type='string'
            select
            InputProps={{
              inputProps: { min: 0 },
            }}
            sx={{
              mt: 3,
            }}
          >
            {environmentCombo.map((option) => (
              <MenuItem key={option.envCode}
                value={option.envCode}>
                {option.envName}
              </MenuItem>
            ))}
          </TextField>

        </div>
      </div>
      <div className='row'>
        <div className='col-md-6'>
          <TextField
            sx={{
              mt: 3
            }}
            fullWidth
            error={Boolean(props.formik.touched.username && props.formik.errors.username)}
            helperText={props.formik.touched.username && props.formik.errors.username}
            onChange={(e) => {
              props.formik.handleChange(e);
            }}
            // value={username}
            value={props.formik.values.username}
            label={t('SAP Link User Name')}
            name='username'
            type='text'
          />
        </div>
        <div className='col col-xl-4'>
          <FormControl
            fullWidth
            sx={{
              mt: 3
            }}
            style={{
              width: '100%',
              display: 'inline-block'
            }}>
            <InputLabel
              htmlFor='outlined-adornment-password'
              error={Boolean(props.formik.touched.password && props.formik.errors.password)}
              value={props.formik.values.password}
              name='password'
            >
              {t('SAP Link Password')}
            </InputLabel>
            <OutlinedInput
              autoComplete='on'
              fullWidth
              error={Boolean(props.formik.touched.password && props.formik.errors.password)}
              onBlur={props.formik.handleBlur}
              onChange={props.formik.handleChange}
              name='password'
              value={props.formik.values.password.trim()}
              type={values.showPassword ? 'text' : 'password'}
              id='outlined-adornment-password'
              endAdornment={
                <>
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
                  <InputAdornment position='end'>
                    <Tooltip title={t("Download password")} arrow>
                      <IconButton fontSize="small"
                        sx={{
                          ml: .5,
                          mr: -1
                        }}
                        style={{
                          display: 'inline-block'
                        }}
                        onClick={() => handleSubmitDownloadTxt()}
                      >
                        <DownloadIcon
                          fontSize="small"
                          edge='end'
                        />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                </>
              }
              label={t('One Connect Password')}
            />
            {props.formik.errors.password && (
              <Box sx={{ mt: 0 }}>
                <FormHelperText error>{props.formik.errors.password}</FormHelperText>
              </Box>
            )}
          </FormControl>
        </div>
        <div className='col col-xl-2'>
          <Button
            disabled={props.formik.values.password.length == 0 ? false : true}
            fullWidth
            variant='outlined'
            sx={{
              mt: 3,
              height: '55px',
            }}
            value={nanoid().substring(0, 17) + randomSpecialChar()}
            name='password'
            onClick={(e) => {
              props.formik.handleChange(e);
              handleSubmitDownloadTxt(e);
            }}
          >
            {t('Generate')}
          </Button>
        </div>
      </div>
      <div className='row'>
        <div className='col-lg'>
          <Typography
            sx={{ fontWeight: 'bold', mt: 3 }}>
            {/* {t('* The One Connect username and password will only be displayed once, we recommend that you save them for security reasons.')}<br></br> */}
            {t('* This username and password will be used to configure SAP RFC.')}
          </Typography>
        </div>
      </div>
    </form>
  );
};
