/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import * as React from 'react';
import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  Container,
  Step,
  StepLabel,
  Stepper,
  Typography,
  TextField,
  Grid,
  Stack,
  InputAdornment,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormLabel,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useRouter } from 'next/router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faServer, faUser, faLock, faTag, faPenNib, faFile, faPenToSquare, faMicrochip, faMemory } from '@fortawesome/free-solid-svg-icons';
import SettingsIcon from '@mui/icons-material/Settings';
import { styled } from '@mui/material/styles';
import toast from 'react-hot-toast';
import { Scrollbar } from '../../../components/scrollbar';
import PropTypes from 'prop-types';
import axios from 'axios';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import OutlinedInput from '@mui/material/OutlinedInput';
import IconButton from '@mui/material/IconButton';
import { Download as DownloadIcon } from '../../../icons/download';
import Tooltip from '@mui/material/Tooltip';
import FormHelperText from '@mui/material/FormHelperText';
import { nanoid } from 'nanoid';
import { descargarArchivoTXT } from '../new-workspace/step-labels/DownloadFiles';
import { handleLogout } from '../../../functions/logout';

const ColorlibStepIconRoot = styled('div')(({ theme, ownerState }) => ({
  backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[700] : '#ccc',
  zIndex: 1,
  color: '#fff',
  width: 40,
  height: 40,
  display: 'flex',
  borderRadius: '50%',
  justifyContent: 'center',
  alignItems: 'center',
  ...(ownerState.active && {
    backgroundColor: '#5195c8'
  }),
}));

function ColorlibStepIcon(props) {
  const { active, completed, className } = props;
  const icons = {
    1: <FontAwesomeIcon icon={faFile} fontSize='large' />,
    2: <SettingsIcon />,
    3: <FontAwesomeIcon icon={faMicrochip} fontSize='large' />,
  };
  return (
    <ColorlibStepIconRoot ownerState={{ completed, active }} className={className}>
      {icons[String(props.icon)]}
    </ColorlibStepIconRoot>
  );
}

ColorlibStepIcon.propTypes = {
  active: PropTypes.bool,
  className: PropTypes.string,
  completed: PropTypes.bool,
  icon: PropTypes.node,
};

export const AddAskSapWizard = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { workspaceId, workspaceName } = router.query;
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [kafkaSecrets, setKafkaSecrets] = useState([]);
  const [environmentCombo, setEnvironment] = useState([]);
  const [showPassword, setShowPassword] = useState(false);

  const role = typeof window !== 'undefined' ? sessionStorage.getItem("role") : null;
  const email = role !== "ROLE_ADMIN" ? (typeof window !== 'undefined' ? localStorage.getItem('email') : null) : (typeof window !== 'undefined' ? localStorage.getItem('customerEmail') : null);

  useEffect(() => {
    const fetchSecrets = async () => {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-secrets?companyEmail=${email}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
        });
        setKafkaSecrets(response.data);
      } catch (error) {
        console.error("Error fetching kafka secrets:", error);
      }
    };
    if (email) fetchSecrets();

    const fetchEnvironments = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE}/cwc/sap-env-catalog`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
        });
        setEnvironment(res.data);
      } catch (error) {
        if (error.response?.status === 401) {
          toast(t('Token has expired. Please log in again'), { icon: '⌛', duration: 10000 });
          handleLogout();
          router.push('/');
        } else {
          toast.error(t('An error occurred loading environments: ') + error.message);
        }
      }
    };
    fetchEnvironments();
  }, [email, t, router]);

  const handleClickShowPassword = () => setShowPassword(!showPassword);
  const handleMouseDownPassword = (event) => event.preventDefault();

  function randomSpecialChar() {
    const specialCharacters = "!@#$%^&*()_+-=[]{}|,.<>?"; 
    const randomIndex = Math.floor(Math.random() * specialCharacters.length);
    return specialCharacters.charAt(randomIndex);
  }

  const handleSubmitDownloadTxt = (e, customPassword) => {
    let contenidoTexto = customPassword || formik.values.oneConnectPassword;
    if (contenidoTexto.length === 0 || !contenidoTexto) {
      return toast.error(t("Please set a valid Password"));
    } else {
      const fileName = 'Ask SAP PASSWORD';
      return descargarArchivoTXT(contenidoTexto, fileName);
    }
  };

  const formik = useFormik({
    initialValues: {
      topicPrefix: '',
      companyEmail: email || '',
      sapEnvironment: '',
      oneConnectPassword: '',
      oneConnectUser: '',
      resources: {
        requestsMemory: '256',
        requestsCpu: '100',
        limitsMemory: '512',
        limitsCpu: '500'
      },
      kafkaSecretId: '',
      askSapKafkaConfigurationRequest: {
        partition: 1,
        replicas: 1,
        retention: 604800000,
        deploymentType: 'CLOUD'
      }
    },
    validationSchema: Yup.object({
      topicPrefix: Yup.string().required(t('Topic prefix is required')),
      companyEmail: Yup.string().email(t('Must be a valid email')).required(t('Email is required')),
      sapEnvironment: Yup.string().required(t('SAP Environment is required')),
      oneConnectUser: Yup.string().required(t('Username is required')),
      oneConnectPassword: Yup.string().required(t('Password is required')),
      kafkaSecretId: Yup.string().required(t('Kafka Secret is required')),
    }),
    onSubmit: async (values) => {
      try {
        setIsSubmitting(true);
        const payload = {
            ...values,
            workspaceId: workspaceId,
            resources: {
              requestsMemory: `${values.resources.requestsMemory}Mi`,
              requestsCpu: `${values.resources.requestsCpu}m`,
              limitsMemory: `${values.resources.limitsMemory}Mi`,
              limitsCpu: `${values.resources.limitsCpu}m`
            },
            askSapKafkaConfigurationRequest: {
                ...values.askSapKafkaConfigurationRequest,
                partition: parseInt(values.askSapKafkaConfigurationRequest.partition),
                replicas: parseInt(values.askSapKafkaConfigurationRequest.replicas),
                retention: parseInt(values.askSapKafkaConfigurationRequest.retention)
            }
        };

        await axios.post(`${process.env.NEXT_PUBLIC_API_BASE}/builder/api/v1/asksap`, payload, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
        });

        toast.success(t('Ask Sap link created successfully!'));
        router.push(`/dashboard/id?workspaceId=${workspaceId}&workspaceName=${workspaceName}`);
      } catch (error) {
        console.error("Error creating Ask Sap:", error);
        toast.error(t('Failed to create Ask Sap: ') + (error.response?.data?.message || error.message));
      } finally {
        setIsSubmitting(false);
      }
    }
  });

  const steps = [
    t('Create Ask Sap Link'),
    t('Connection Details'),
    t('Advance settings'),
  ];

  const handleNext = async () => {
    const errors = await formik.validateForm();
    if (activeStep === 0) {
      if (errors.topicPrefix || errors.companyEmail || errors.sapEnvironment || errors.oneConnectUser || errors.oneConnectPassword) {
        formik.setFieldTouched('topicPrefix', true);
        formik.setFieldTouched('companyEmail', true);
        formik.setFieldTouched('sapEnvironment', true);
        formik.setFieldTouched('oneConnectUser', true);
        formik.setFieldTouched('oneConnectPassword', true);
        return;
      }
    } else if (activeStep === 1) {
      if (errors.kafkaSecretId) {
        formik.setFieldTouched('kafkaSecretId', true);
        return;
      }
    }
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  return (
    <Box sx={{ py: 4 }}>
      <Container maxWidth="md">
        <Card sx={{ p: 4 }}>
          <Stepper activeStep={activeStep} alternativeLabel connector={null} sx={{ mb: 5 }}>
            {steps.map((label, index) => (
              <Step key={label}>
                <StepLabel StepIconComponent={ColorlibStepIcon}>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <form onSubmit={(e) => e.preventDefault()}>
            {activeStep === 0 && (
              <Box>
                <Typography variant="h6" sx={{ mb: 3, color: '#5195c8', textAlign: 'center' }}>
                  {t('Step 1: Create Ask Sap Link')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
                  {t('Define the basic details for your Ask Sap connection.')}
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('Ask Sap Name (Topic Prefix)')}
                      name="topicPrefix"
                      onBlur={formik.handleBlur}
                      onChange={formik.handleChange}
                      value={formik.values.topicPrefix}
                      error={Boolean(formik.touched.topicPrefix && formik.errors.topicPrefix)}
                      helperText={formik.touched.topicPrefix && formik.errors.topicPrefix}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth error={Boolean(formik.touched.sapEnvironment && formik.errors.sapEnvironment)}>
                      <InputLabel id="sap-environment-label">{t('SAP Environment')}</InputLabel>
                      <Select
                        labelId="sap-environment-label"
                        name="sapEnvironment"
                        value={formik.values.sapEnvironment}
                        label={t('SAP Environment')}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        sx={{ minWidth: 180 }}
                      >
                        {environmentCombo.map((option) => (
                          <MenuItem key={option.envCode} value={option.envCode}>
                            {option.envName}
                          </MenuItem>
                        ))}
                      </Select>
                      {formik.touched.sapEnvironment && formik.errors.sapEnvironment && (
                        <FormHelperText error>{formik.errors.sapEnvironment}</FormHelperText>
                      )}
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('Username')}
                      name="oneConnectUser"
                      onBlur={formik.handleBlur}
                      onChange={formik.handleChange}
                      value={formik.values.oneConnectUser}
                      error={Boolean(formik.touched.oneConnectUser && formik.errors.oneConnectUser)}
                      helperText={formik.touched.oneConnectUser && formik.errors.oneConnectUser}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <FormControl fullWidth>
                      <InputLabel htmlFor="outlined-adornment-password" error={Boolean(formik.touched.oneConnectPassword && formik.errors.oneConnectPassword)}>
                        {t('Password')}
                      </InputLabel>
                      <OutlinedInput
                        id="outlined-adornment-password"
                        name="oneConnectPassword"
                        type={showPassword ? 'text' : 'password'}
                        value={formik.values.oneConnectPassword}
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        error={Boolean(formik.touched.oneConnectPassword && formik.errors.oneConnectPassword)}
                        endAdornment={
                          <>
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle password visibility"
                                onClick={handleClickShowPassword}
                                onMouseDown={handleMouseDownPassword}
                                edge="end"
                              >
                                {showPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                            <InputAdornment position="end">
                              <Tooltip title={t("Download password")} arrow>
                                <IconButton
                                  sx={{ ml: .5, mr: -1 }}
                                  onClick={(e) => handleSubmitDownloadTxt(e)}
                                >
                                  <DownloadIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </InputAdornment>
                          </>
                        }
                        label={t('OneConnect Password')}
                      />
                      {formik.touched.oneConnectPassword && formik.errors.oneConnectPassword && (
                        <FormHelperText error>{formik.errors.oneConnectPassword}</FormHelperText>
                      )}
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Button
                      fullWidth
                      variant="outlined"
                      sx={{ height: '55px' }}
                      onClick={(e) => {
                        const newPassword = nanoid().substring(0, 17) + randomSpecialChar();
                        formik.setFieldValue('oneConnectPassword', newPassword);
                        handleSubmitDownloadTxt(e, newPassword);
                      }}
                    >
                      {t('Generate')}
                    </Button>
                  </Grid>
                </Grid>
              </Box>
            )}

            {activeStep === 1 && (
              <Box>
                <Typography variant="h6" sx={{ mb: 3, color: '#5195c8', textAlign: 'center' }}>
                  {t('Step 2: Connection Details')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
                  {t('Configure your Kafka parameters and secret selection.')}
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12}>
                    <FormControl fullWidth error={Boolean(formik.touched.kafkaSecretId && formik.errors.kafkaSecretId)}>
                      <InputLabel id="kafka-secret-label">{t('Kafka Secret')}</InputLabel>
                      <Select
                        labelId="kafka-secret-label"
                        name="kafkaSecretId"
                        value={formik.values.kafkaSecretId}
                        label={t('Kafka Secret')}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        sx={{ minWidth: 200 }}
                      >
                        {kafkaSecrets.map((secret) => (
                          <MenuItem key={secret.id} value={secret.id}>
                            {secret.secretName}
                          </MenuItem>
                        ))}
                      </Select>
                      {formik.touched.kafkaSecretId && formik.errors.kafkaSecretId && (
                        <FormHelperText error>{formik.errors.kafkaSecretId}</FormHelperText>
                      )}
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      sx={{ width: 120 }}
                      type="number"
                      label={t('Partitions')}
                      name="askSapKafkaConfigurationRequest.partition"
                      onChange={formik.handleChange}
                      value={formik.values.askSapKafkaConfigurationRequest.partition}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      type="number"
                      label={t('Replicas')}
                      sx={{ width: 120 }}
                      name="askSapKafkaConfigurationRequest.replicas"
                      onChange={formik.handleChange}
                      value={formik.values.askSapKafkaConfigurationRequest.replicas}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      type="number"
                      label={t('Retention (ms)')}
                      name="askSapKafkaConfigurationRequest.retention"
                      onChange={formik.handleChange}
                      value={formik.values.askSapKafkaConfigurationRequest.retention}
                    />
                  </Grid>

                </Grid>
              </Box>
            )}

            {activeStep === 2 && (
              <Box>
                <Typography variant="h6" sx={{ mb: 3, color: '#5195c8', textAlign: 'center' }}>
                  {t('Step 3: Advance settings')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
                  {t('Allocate CPU and Memory resources.')}
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>{t('CPU Requests')}</Typography>
                    <TextField
                      fullWidth
                      name="resources.requestsCpu"
                      onChange={formik.handleChange}
                      sx={{ width: 240 }}
                      value={formik.values.resources.requestsCpu}
                      InputProps={{ endAdornment: <InputAdornment position="end">m</InputAdornment> }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>{t('Memory Requests')}</Typography>
                    <TextField
                      fullWidth
                      name="resources.requestsMemory"
                      onChange={formik.handleChange}
                      sx={{ width: 240 }}
                      value={formik.values.resources.requestsMemory}
                      InputProps={{ endAdornment: <InputAdornment position="end">Mi</InputAdornment> }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>{t('CPU Limits')}</Typography>
                    <TextField
                      fullWidth
                      name="resources.limitsCpu"
                      onChange={formik.handleChange}
                      sx={{ width: 240 }}
                      value={formik.values.resources.limitsCpu}
                      InputProps={{ endAdornment: <InputAdornment position="end">m</InputAdornment> }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>{t('Memory Limits')}</Typography>
                    <TextField
                      fullWidth
                      name="resources.limitsMemory"
                      onChange={formik.handleChange}
                      sx={{ width: 240 }}
                      value={formik.values.resources.limitsMemory}
                      InputProps={{ endAdornment: <InputAdornment position="end">Mi</InputAdornment> }}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}

            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button onClick={() => router.back()} disabled={isSubmitting} variant="outlined" type="button">
                {t('Cancel')}
              </Button>
              {activeStep > 0 && (
                <Button onClick={handleBack} disabled={isSubmitting} variant="outlined" type="button">
                  {t('Back')}
                </Button>
              )}
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  type="button"
                  onClick={() => formik.handleSubmit()}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? t('Creating...') : t('Create Ask Sap')}
                </Button>
              ) : (
                <Button variant="contained" onClick={handleNext} type="button">
                  {t('Next')}
                </Button>
              )}
            </Box>
          </form>
        </Card>
      </Container>
    </Box>
  );
};
