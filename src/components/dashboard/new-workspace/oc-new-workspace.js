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
import {
  Container,
  Modal,
  Button,
  Typography,
  Box,
  Card
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import { useRouter } from 'next/router';
import * as Yup from 'yup';
import PropTypes from 'prop-types';
import { faFile, faPenToSquare } from '@fortawesome/free-solid-svg-icons';
import TopicIcon from '@mui/icons-material/Topic';
import SettingsIcon from '@mui/icons-material/Settings';
import { styled } from '@mui/material/styles';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import { gtm } from '../../../lib/gtm';
import { useMounted } from '../../../hooks/use-mounted';
import { CreateWorkspace } from './step-labels/create-workspace';
import { ConnectionDetails } from './step-labels/connection-details';
import { Settings } from './step-labels/settings';
import toast from "react-hot-toast";
import axios from 'axios';
import { Scrollbar } from '../../../components/scrollbar';
import { handleLogout } from '../../../functions/logout';
import { AdvanceSettings } from './step-labels/advance-settings';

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
    2: <FontAwesomeIcon icon={faPenToSquare} fontSize='large' />,
    3: <TopicIcon />,
    4: <SettingsIcon />,
  };
  return (
    <ColorlibStepIconRoot ownerState={{ completed, active }} className={className}>
      {icons[String(props.icon)]}
    </ColorlibStepIconRoot>
  );
}
ColorlibStepIcon.propTypes = {
  /**
   * Whether this step is active.
   * @default false
   */
  active: PropTypes.bool,
  className: PropTypes.string,
  /**
   * Mark the step as completed. Is passed to child components.
   * @default false
   */
  completed: PropTypes.bool,
  /**
   * The label displayed in the step icon.
   */
  icon: PropTypes.node,
};
function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}
CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};
export const OCNewWorkspace = () => {
  const { t } = useTranslation();
  const isMounted = useMounted();
  const router = useRouter();
  const role = sessionStorage.getItem("role");
  const steps = [t('Create SAP Link'), t('Connection Details'), t('Topic Settings'), t('Advance settings')];
  const [activeStep, setActiveStep] = React.useState(0);
  const [skipped, setSkipped] = React.useState(new Set());
  const [open, setOpen] = React.useState(false);
  const [submitted, setSubmitted] = useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => { setOpen(false), router.push('/dashboard') };

  const noSecurity = localStorage.getItem('NO_SECURITY');

  const userRole = sessionStorage.getItem("role");

  const _userWorkspacesNames = userRole !== "ROLE_ADMIN" ? sessionStorage.getItem("userWorkspacesNames") : sessionStorage.getItem("adminUserWorkspacesNames");
  const formikSelectRegion = useFormik({
    initialValues: {
      region: '',
    },
    validationSchema: Yup.object({
      region: Yup.string().max(255).required(t('Please select a region')),
    }),
    onSubmit: values => {
      handleNext();
    },
  });
  const formikCreateWorkspace = useFormik({
    initialValues: {
      topicPrefix: '',
      sapEnv: '',
      username: '',
      password: '',
    },
    validationSchema: Yup.object({
      topicPrefix: Yup.string()
        .max(18, t('Maximum 18 characters'))
        .matches(/^[\w\s-]+$/, t('No special characters allowed'))
        .test('unique-topic-prefix-env', t('Topic prefix and environment combination must be unique'), function (value) {
          const sapEnv = this.parent.sapEnv;
          if (!sapEnv || !value) return true;
          if (_userWorkspacesNames) {
            try {
              const workspaces = JSON.parse(_userWorkspacesNames);
              const isDuplicate = workspaces.some(ws => ws.topicPrefix === value && ws.sapEnvironment === sapEnv);
              return !isDuplicate;
            } catch (e) {
              return true;
            }
          }
          return true;
        })
        .required(t('This field is required')),
      sapEnv: Yup.string().max(255).required(t('This field is required')),
      username: Yup.string().max(255).required(t('This field is required')),
      password: Yup.string()
        .max(18, t('Maximum 18 characters'))
        .matches(/^(?=.*[^a-zA-Z0-9])/, t('At least 1 special character (not a letter or number)'))
        .required(t('This field is required')),

      // password: Yup.string().max(255),
    }),
    onSubmit: values => {
      handleNext();
    },
  });
  const formikConnectionDetails = useFormik({
    initialValues: {
      bootstrapServer: '',
      clusterId: '',
      key: '',
      secret: '',
      schemaRegistryUrl: '',
      schemaRegistryApi: '',
      schemaRegistryService: '',
      deploymentType: 'CLOUD',
      securityProtocol: '',
      kafkaSecretName: '',
      kafkaSecretDescription: '',
      kafkaSecretId: null,
    },
    validationSchema: Yup.object({
      kafkaSecretName: Yup.string().when('kafkaSecretId', {
        is: (val) => val === null || val === undefined,
        then: Yup.string()
          .max(255)
          .matches(/^[a-z0-9]([-a-z0-9]*[a-z0-9])?$/, t('Invalid name. Use only lowercase letters, numbers, and dashes. Must start and end with an alphanumeric character.'))
          .required(t('Secret name is required')),
        otherwise: Yup.string().nullable(),
      }),
      kafkaSecretDescription: Yup.string().max(500).nullable(),
      bootstrapServer: Yup.string().when('kafkaSecretId', {
        is: (val) => val === null || val === undefined,
        then: Yup.string().max(255).required(t('This field is required')),
        otherwise: Yup.string().nullable(),
      }),
      schemaRegistryUrl: Yup.string().when('kafkaSecretId', {
        is: (val) => val === null || val === undefined,
        then: Yup.string().max(255).required(t('This field is required')),
        otherwise: Yup.string().nullable(),
      }),
      key: Yup.string().when('kafkaSecretId', {
        is: (val) => val === null || val === undefined,
        then: noSecurity ? Yup.string().max(255).required(t('This field is required')) : Yup.string().max(255).nullable(),
        otherwise: Yup.string().nullable(),
      }),
      secret: Yup.string().when('kafkaSecretId', {
        is: (val) => val === null || val === undefined,
        then: noSecurity ? Yup.string().max(255).required(t('This field is required')) : Yup.string().max(255).nullable(),
        otherwise: Yup.string().nullable(),
      }),
      schemaRegistryApi: Yup.string().when('kafkaSecretId', {
        is: (val) => val === null || val === undefined,
        then: noSecurity ? Yup.string().max(255).required(t('This field is required')) : Yup.string().max(255).nullable(),
        otherwise: Yup.string().nullable(),
      }),
      schemaRegistryService: Yup.string().when('kafkaSecretId', {
        is: (val) => val === null || val === undefined,
        then: noSecurity ? Yup.string().max(255).required(t('This field is required')) : Yup.string().max(255).nullable(),
        otherwise: Yup.string().nullable(),
      }),
      clusterId: Yup.string().when(['kafkaSecretId', 'deploymentType'], {
        is: (kafkaSecretId, deploymentType) => (kafkaSecretId === null || kafkaSecretId === undefined) && deploymentType === 'CLOUD',
        then: Yup.string().required(t('Cluster ID is required')),
        otherwise: Yup.string().nullable(),
      }),
    }),
    onSubmit: values => {
      handleNext();
    },
  });
  const formikSettings = useFormik({
    initialValues: {
      partitionNumber: '1',
      replicaNumber: '3',
      messageRetentionPeriod: '7',
      topicMessageSize: '1',
    },
    validationSchema: Yup.object({
      partitionNumber: Yup
        .number()
        .required(t('This field is required'))
        .max(99, t('Maximum value must lower than 100'))
        .min(1, t('Minimum value must be greater than 0')),
      replicaNumber: Yup
        .number()
        .required(t('This field is required'))
        .max(99, t('Maximum value must lower than 100'))
        .min(3, t('Minimum value must be greater than 2')),
      messageRetentionPeriod: Yup
        .number()
        .required(t('This field is required'))
        .max(180, t('Maximum value must lower than 181'))
        .min(1, t('Minimum value must be greater than 0')),
      topicMessageSize: Yup
        .number()
        .required(t('This field is required'))
        .max(180, t('Maximum value must lower than 181'))
        .min(1, t('Minimum value must be greater than 0')),
    }),
    onSubmit: values => {
      handleNext();
    },
  });

  const formikAdvance = useFormik({
    initialValues: {
      requestCpu: '250',
      requestMemory: '300',
      limitCpu: '500',
      limitMemory: '800',
    },
    validationSchema: Yup.object({
      requestCpu: Yup
        .number()
        .required(t('This field is required')),

      requestMemory: Yup
        .number()
        .required(t('This field is required')),

      limitCpu: Yup
        .number()
        .required(t('This field is required')),

      limitMemory: Yup
        .number()
        .required(t('This field is required')),
    }),

    onSubmit: values => {
      handleFormSubmit();
    },
  });

  const handleSubmit = () => {
    switch (activeStep) {
      case 0: formikCreateWorkspace.handleSubmit(); break;
      case 1: formikConnectionDetails.handleSubmit(); break;
      case 2: formikSettings.handleSubmit(); break;
      case 3: formikAdvance.handleSubmit(); break;
    }
  };
  const handleFormSubmit = () => {
    const message = toast.loading('Please wait...');
    setSubmitted(true);

    const resources = {
      requestsMemory: `${formikAdvance.values.requestMemory}Mi`,
      requestsCpu: `${formikAdvance.values.requestCpu}m`,
      limitsMemory: `${formikAdvance.values.limitMemory}Mi`,
      limitsCpu: `${formikAdvance.values.limitCpu}m`,
    }

    const config = {
      headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
    };
    axios.post(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/workspace`, {
      companyEmail: role !== "ROLE_ADMIN" ? localStorage.getItem('email') : localStorage.getItem('customerEmail'),
      topicPrefix: formikCreateWorkspace.values.topicPrefix,
      sapEnvironment: formikCreateWorkspace.values.sapEnv,
      oneConnectPassword: formikCreateWorkspace.values.password,
      oneConnectUser: formikCreateWorkspace.values.username,
      resources,
      kafkaSecretId: formikConnectionDetails.values.kafkaSecretId,
      kafkaSecretName: formikConnectionDetails.values.kafkaSecretId ? null : formikConnectionDetails.values.kafkaSecretName,
      workSpaceKafkaConfigurationRequest: {
        kafkaAddress: formikConnectionDetails.values.kafkaSecretId ? null : formikConnectionDetails.values.bootstrapServer,

        partition: formikSettings.values.partitionNumber,

        replicas: formikSettings.values.replicaNumber,

        retention: formikSettings.values.messageRetentionPeriod * 24 * 60 * 60 * 1000,

        connectionKey: formikConnectionDetails.values.kafkaSecretId ? null : formikConnectionDetails.values.key,

        connectionSecret: formikConnectionDetails.values.kafkaSecretId ? null : formikConnectionDetails.values.secret,

        schemaRegistryUrl: formikConnectionDetails.values.kafkaSecretId ? null : formikConnectionDetails.values.schemaRegistryUrl,

        schemaRegistryPassword: formikConnectionDetails.values.kafkaSecretId ? null : (formikConnectionDetails.values.schemaRegistryApi + ':' + formikConnectionDetails.values.schemaRegistryService),

        deploymentType: formikConnectionDetails.values.deploymentType,
        securityProtocol: formikConnectionDetails.values.kafkaSecretId ? null : formikConnectionDetails.values.securityProtocol,
        kafkaSecretName: formikConnectionDetails.values.kafkaSecretId ? null : formikConnectionDetails.values.kafkaSecretName,
        kafkaSecretDescription: formikConnectionDetails.values.kafkaSecretId ? null : formikConnectionDetails.values.kafkaSecretDescription,
        secretDescription: formikConnectionDetails.values.kafkaSecretId ? null : formikConnectionDetails.values.kafkaSecretDescription
      }
    }
      , config).then((response) => {
        var workspaceIdParam = response.data.workSpaceId
        var workspaceNameParam = response.data.workSpaceName
        toast.success('SAP Link created', {
          id: message,
        });
        if (role !== "ROLE_ADMIN") {
          router.push({
            pathname: `id`,
            query: {
              workspaceId: workspaceIdParam,
              workspaceName: workspaceNameParam
            }
          })
        } else {
          router.push('/dashboard/admin/users')
        }
      }).catch((error) => {

        let errorMessage = 'An unexpected error occurred.';

        if (error.response) {
          if (error.response.status === 401) {
            toast(t('Token has expired. Please log in again'), {
              icon: '⌛',
              duration: 10000,
              id: message
            });
            handleLogout();
            router.push('/');
            return;
          }

          if (error.response.data && error.response.data.errors) {
            errorMessage = error.response.data.errors;
          } else {
            errorMessage = `Error: ${error.response.status} - ${error.response.statusText}`;
          }
        } else if (error.request) {
          errorMessage = 'Network Error: Could not connect to the server.';
        }

        toast.error(errorMessage, {
          id: message,
          duration: 6000
        });


        setSubmitted(false);
      });
  };
  function getStepContent(step) {
    switch (step) {
      case 0:
        return (
          <CreateWorkspace formik={formikCreateWorkspace} />
        );
      case 1:
        return (
          <ConnectionDetails formik={formikConnectionDetails} />
        );
      case 2:
        return (
          <Settings formik={formikSettings} />
        );
      case 3:
        return (
          <AdvanceSettings formik={formikAdvance} />
        );
      default:
        return "Unknown step";
    }
  }


  const handleNext = async () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleTestConnection = async () => {
    try {
      const payload = {
        kafkaAddress: formikConnectionDetails.values.bootstrapServer,
        connectionKey: formikConnectionDetails.values.key,
        connectionSecret: formikConnectionDetails.values.secret,
        schemaRegistryUrl: formikConnectionDetails.values.schemaRegistryUrl,
        schemaRegistryPassword:
          formikConnectionDetails.values.schemaRegistryApi +
          ':' +
          formikConnectionDetails.values.schemaRegistryService,
        clusterId: formikConnectionDetails.values.clusterId,
        deploymentType: formikConnectionDetails.values.deploymentType,
        securityProtocol: formikConnectionDetails.values.securityProtocol,
      };

      const config = {
        headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
      };

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/workspaceconfiguration/testConnections`,
        payload,
        config
      );

      return response.data;
    } catch (error) {
      toast.error(t('Connection test failed: ') + error.message);
      return null;
    }
  };

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    setOpen(true);
  }, []);

  const [stepperOrientation, setStepperOrientation] = useState(window.innerWidth);
  const [modalWidth, setModalWidth] = useState(window.innerWidth);
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const updateWindowDimensions = () => {
      const newWidth = window.innerWidth;
      setWidth(newWidth);
    };
    window.addEventListener("resize", updateWindowDimensions);
    {
      width < 667 ?
        setStepperOrientation('vertical')
        :
        width > 667 ?
          setStepperOrientation('horizontal')
          :
          ''
    }
    {
      width < 1024 ?
        setModalWidth('small')
        :
        width > 1024 ?
          setModalWidth('normal') :
          ''
    }
    return () => window.removeEventListener("resize", updateWindowDimensions)
  }, [width]);

  return (
    <>
      <Container
        maxWidth='sm'
      >
        <Modal
          sx={{
            mt: '6%',
            // mb: '5%',
            overflow: 'scroll',
          }}
          open={activeStep === steps.length ? !open : open}
        >
          <Card
            sx={{
              // position: 'absolute',
              // transform: 'translate(-50%, -50%)',
              // left: '50%',
              // top: '40%',
              bgcolor: 'background.paper',
              borderRadius: 3,
              p: 4,
              boxShadow: 24,
              // width: '62%',
              width: modalWidth == 'small' ? '86%' : '62%',
              flexGrow: 1,
              // mx: '19%',
              mx: modalWidth == 'small' ? '7%' : '19%',
            }}
          >
            <Scrollbar
              sx={{
                height: '100%',
                '& .simplebar-content': {
                  height: '100%',
                },
              }}
            >
              <Stepper
                orientation={stepperOrientation === 'horizontal' ? 'horizontal' : 'vertical'}
                activeStep={activeStep}>
                {steps.map((label) => {
                  const stepProps = {};
                  const labelProps = {};
                  return (
                    <Step key={label} {...stepProps}>
                      <StepLabel StepIconComponent={ColorlibStepIcon} {...labelProps}>{label}</StepLabel>
                    </Step>
                  );
                })}
              </Stepper>
            </Scrollbar>
            <Typography
              component={'div'}
              sx={{
                mt: 2,
                mb: 1
              }}>
              {getStepContent(activeStep)}
            </Typography>
            <Box sx={{
              display: 'flex',
              flexDirection: 'row',
              pt: 2
            }}
            >
              {role !== "ROLE_ADMIN" ? (
                <Button
                  variant='contained'
                  color='error'
                  onClick={() => router.push('/dashboard')}
                  sx={{
                    mr: 1,
                  }}
                >
                  {t('Cancel')}
                </Button>
              ) : (
                <Button
                  variant='contained'
                  color='error'
                  onClick={() => router.push('/dashboard/admin/users')}
                  sx={{
                    mr: 1,
                  }}
                >
                  {t('Cancel')}
                </Button>
              )}
              <Box sx={{
                flex: '1 1 auto'
              }}
              />
              <Button
                color="inherit"
                disabled={activeStep === 0}
                onClick={handleBack}
                sx={{
                  mr: 1,
                }}
              >
                {t('Prev')}
              </Button>
              <Button
                variant='contained'
                disabled={submitted}
                color="primary"
                onClick={handleSubmit}
              >
                {activeStep === steps.length - 1 ? 'Finish' : 'Next'}
              </Button>
            </Box>
          </Card>
        </Modal>
      </Container>
    </>
  );
};
