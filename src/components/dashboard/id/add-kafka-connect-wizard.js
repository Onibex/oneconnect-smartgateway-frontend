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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useRouter } from 'next/router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCogs, faCheck } from '@fortawesome/free-solid-svg-icons';
import SettingsIcon from '@mui/icons-material/Settings';
import Divider from '@mui/material/Divider';
import { styled } from '@mui/material/styles';
import toast from 'react-hot-toast';
import PropTypes from 'prop-types';
import axios from 'axios';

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
    1: <SettingsIcon />,
    2: <FontAwesomeIcon icon={faCogs} fontSize="large" />,
    3: <FontAwesomeIcon icon={faCheck} fontSize="large" />,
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

const DEFAULT_KEY_CONVERTER = 'org.apache.kafka.connect.json.JsonConverter';
const DEFAULT_VALUE_CONVERTER = 'org.apache.kafka.connect.json.JsonConverter';

export const AddKafkaConnectWizard = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { workspaceId, workspaceName } = router.query;
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [kafkaSecrets, setKafkaSecrets] = useState([]);

  const role = typeof window !== 'undefined' ? sessionStorage.getItem('role') : null;
  const email = role !== 'ROLE_ADMIN'
    ? (typeof window !== 'undefined' ? localStorage.getItem('email') : null)
    : (typeof window !== 'undefined' ? localStorage.getItem('customerEmail') : null);

  useEffect(() => {
    const fetchSecrets = async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-secrets?companyEmail=${email}`,
          { headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` } }
        );
        setKafkaSecrets(response.data);
      } catch (error) {
        console.error('Error fetching kafka secrets:', error);
      }
    };
    if (email) fetchSecrets();
  }, [email]);

  const formik = useFormik({
    initialValues: {
      kafkaSecretId: '',
      replicas: 1,
      keyConverter: DEFAULT_KEY_CONVERTER,
      valueConverter: DEFAULT_VALUE_CONVERTER,
      storageReplicationFactor: 1,
    },
    validationSchema: Yup.object({
      kafkaSecretId: Yup.string().required(t('Kafka Secret is required')),
      replicas: Yup.number().min(1).required(t('Replicas is required')),
      keyConverter: Yup.string().required(t('Key converter is required')),
      valueConverter: Yup.string().required(t('Value converter is required')),
      storageReplicationFactor: Yup.number().min(1).required(t('Storage replication factor is required')),
    }),
    onSubmit: async (values) => {
      try {
        setIsSubmitting(true);
        const payload = {
          workspaceId,
          kafkaSecretId: values.kafkaSecretId,
          replicas: parseInt(values.replicas, 10),
          keyConverter: values.keyConverter,
          valueConverter: values.valueConverter,
          storageReplicationFactor: parseInt(values.storageReplicationFactor, 10),
        };

        await axios.post(
          `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connect-deployment`,
          payload,
          { headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` } }
        );

        toast.success(t('Kafka Connect deployment created successfully!'));
        router.push(`/dashboard/id?workspaceId=${workspaceId}&workspaceName=${workspaceName}`);
      } catch (error) {
        console.error('Error creating Kafka Connect deployment:', error);
        toast.error(t('Failed to create Kafka Connect: ') + (error.response?.data?.message || error.message));
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const steps = [
    t('Connection Details'),
    t('Advanced settings'),
    t('Summary'),
  ];

  const selectedSecret = kafkaSecrets.find((secret) => secret.id === formik.values.kafkaSecretId);

  const handleNext = async () => {
    const errors = await formik.validateForm();
    if (activeStep === 0) {
      if (errors.kafkaSecretId) {
        formik.setFieldTouched('kafkaSecretId', true);
        return;
      }
    }
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  return (
    <Box sx={{ py: 4 }}>
      <Container maxWidth="md">
        <Card sx={{ p: 4 }}>
          <Stepper activeStep={activeStep} alternativeLabel connector={null} sx={{ mb: 5 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel StepIconComponent={ColorlibStepIcon}>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <form onSubmit={(e) => e.preventDefault()}>
            {activeStep === 0 && (
              <Box>
                <Typography variant="h6" sx={{ mb: 3, color: '#5195c8', textAlign: 'center' }}>
                  {t('Step 1: Connection Details')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
                  {t('Select the Kafka secret that Connect will use to reach your cluster.')}
                </Typography>
                <Grid container spacing={3} justifyContent="center">
                  <Grid item xs={12} sm={10} md={6}>
                    <FormControl fullWidth error={Boolean(formik.touched.kafkaSecretId && formik.errors.kafkaSecretId)}>
                      <InputLabel id="kafka-secret-label">{t('Kafka Secret')}</InputLabel>
                      <Select
                        labelId="kafka-secret-label"
                        name="kafkaSecretId"
                        value={formik.values.kafkaSecretId}
                        label={t('Kafka Secret')}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        sx={{ width: 200 }}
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
                </Grid>
              </Box>
            )}

            {activeStep === 1 && (
              <Box>
                <Typography variant="h6" sx={{ mb: 3, color: '#5195c8', textAlign: 'center' }}>
                  {t('Step 2: Advanced settings')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
                  {t('Tune deployment replicas and cluster internal replication settings.')}
                </Typography>
                <Grid container spacing={3} justifyContent="center">
                  <Grid item xs={12} sm={5} md={5}>
                    <TextField
                      fullWidth
                      type="number"
                      label={t('Replicas')}
                      name="replicas"
                      onChange={formik.handleChange}
                      value={formik.values.replicas}
                      inputProps={{ min: 1 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={5} md={5}>
                    <TextField
                      fullWidth
                      type="number"
                      label={t('Storage replication factor')}
                      name="storageReplicationFactor"
                      onChange={formik.handleChange}
                      value={formik.values.storageReplicationFactor}
                      inputProps={{ min: 1 }}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}

            {activeStep === 2 && (
              <Box>
                <Typography variant="h6" sx={{ mb: 3, color: '#5195c8', textAlign: 'center' }}>
                  {t('Step 3: Summary')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
                  {t('Review your configuration before creating Kafka Connect.')}
                </Typography>
                <Grid container spacing={3} justifyContent="center">
                  <Grid item xs={12} sm={10} md={8}>
                    <TextField
                      fullWidth
                      disabled
                      label={t('SAP Link')}
                      value={workspaceName || ''}
                      variant="filled"
                    />
                  </Grid>
                  <Grid item xs={12} sm={10} md={8}>
                    <TextField
                      fullWidth
                      disabled
                      label={t('Kafka Secret')}
                      value={selectedSecret?.secretName || ''}
                      variant="filled"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Divider sx={{ my: 1 }} />
                  </Grid>
                  <Grid item xs={12} sm={10} md={4}>
                    <TextField fullWidth disabled label={t('Replicas')} value={formik.values.replicas} variant="filled" />
                  </Grid>
                  <Grid item xs={12} sm={10} md={4}>
                    <TextField
                      fullWidth
                      disabled
                      label={t('Storage replication factor')}
                      value={formik.values.storageReplicationFactor}
                      variant="filled"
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
                  {isSubmitting ? t('Creating...') : t('Finish')}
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
