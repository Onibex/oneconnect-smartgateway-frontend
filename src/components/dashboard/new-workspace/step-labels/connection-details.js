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
    TextField,
    Typography,
    Box,
    FormHelperText,
    Link,
    RadioGroup,
    FormControlLabel,
    Radio,
    Select,
    MenuItem,
    Button,
    Snackbar,
    Alert,
    CircularProgress,
    Tooltip
} from '@mui/material';
import CircleIcon from '@mui/icons-material/Circle';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { gtm } from '../../../../lib/gtm';
import { useMounted } from '../../../../hooks/use-mounted';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLink } from '@fortawesome/free-solid-svg-icons';
import FormControl from '@mui/material/FormControl';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import axios from 'axios';
import { FormLabel } from 'react-bootstrap';
import toast from 'react-hot-toast';
import InfoIcon from '@mui/icons-material/Info';
import KeyIcon from '@mui/icons-material/Key';

export const ConnectionDetails = (props) => {
    const { t } = useTranslation();
    const isMounted = useMounted();

    const config = {
        headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
    };

    const [kafkaStatus, setKafkaStatus] = useState('idle'); // 'idle', 'success', 'error'
    const [schemaStatus, setSchemaStatus] = useState('idle'); // 'idle', 'success', 'error'
    const [testingConnection, setTestingConnection] = useState(false);

    const [values, setValues] = React.useState({
        showSecret: false,
    });
    const [values1, setValues1] = React.useState({
        schemaRegistryService: false,
    });

    const [kafkaSecrets, setKafkaSecrets] = useState([]);
    const [isLoadingSecrets, setIsLoadingSecrets] = useState(true);
    const [useExistingSecret, setUseExistingSecret] = useState(false);
    const [selectedSecret, setSelectedSecret] = useState('');

    useEffect(() => {
        const fetchSecrets = async () => {
            setIsLoadingSecrets(true);
            try {
                const role = sessionStorage.getItem('role');
                const companyEmail = role !== "ROLE_ADMIN" ? localStorage.getItem('email') : localStorage.getItem('customerEmail');
                const response = await axios.get(
                    `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-secrets`, 
                    { 
                        ...config,
                        params: { companyEmail }
                    }
                );
                if (response.data && response.data.length > 0) {
                    setKafkaSecrets(response.data);
                    // If we have secrets, we can default to using them or let user choose
                    // For now, let's just populate the list
                }
            } catch (error) {
                console.error("Error fetching kafka secrets", error);
                // Keep empty list or handle error
            } finally {
                setIsLoadingSecrets(false);
            }
        };
        fetchSecrets();
    }, []);

    const handleChange = (prop) => (event) => {
        setValues({ ...values, [prop]: event.target.value });
    };

    const handleClickShowSecret = () => {
        setValues({ ...values, showSecret: !values.showSecret });
    };

    const handleMouseDownSecret = (event) => {
        event.preventDefault();
    };

    const handleClickShowSchemaRegistryService = () => {
        setValues1({ ...values1, schemaRegistryService: !values1.schemaRegistryService });
    };

    const handleMouseDownSchemaRegistryService = (event) => {
        event.preventDefault();
    };

    const handleDeploymentTypeChange = (deployment) => {
        // Al cambiar el tipo de despliegue, reseteamos los campos dependientes
        if (deployment === 'CLOUD') {
            props.formik.setFieldValue('securityProtocol', 'SASL_SSL'); // Cloud siempre usa seguridad
        } else { // ONPREMISE
            props.formik.setFieldValue('securityProtocol', 'NO_SECURITY');
        }
        // Reseteamos el estado de los indicadores de conexión
        setKafkaStatus('idle');
        setSchemaStatus('idle');
    }

    const handleSecurityProtocolChange = (security) => {
        // Si el usuario selecciona "Sin seguridad", limpiamos los campos de credenciales
        if (security === 'NO_SECURITY') {
            props.formik.setFieldValue('key', '');
            props.formik.setFieldValue('secret', '');
            props.formik.setFieldValue('schemaRegistryApi', '');
            props.formik.setFieldValue('schemaRegistryService', '');
        }
        setKafkaStatus('idle');
        setSchemaStatus('idle');
    }

    const handleTestConnection = async () => {
        setTestingConnection(true);
        setKafkaStatus('idle');
        setSchemaStatus('idle');

        try {
            const payload = {
                kafkaAddress: props.formik.values.bootstrapServer,
                connectionKey: props.formik.values.key,
                connectionSecret: props.formik.values.secret,
                schemaRegistryUrl: props.formik.values.schemaRegistryUrl,
                schemaRegistryPassword: `${props.formik.values.schemaRegistryApi}:${props.formik.values.schemaRegistryService}`,
                clusterId: props.formik.values.clusterId,
                deploymentType: props.formik.values.deploymentType,
                securityProtocol: props.formik.values.securityProtocol,
            };

            const response = await axios.post(
                `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/workspaceconfiguration/testConnections`,
                payload,
                config
            );

            const { kafkaStatusCode, schemaRegistryStatusCode } = response.data;

            setKafkaStatus(kafkaStatusCode === 200 ? 'success' : 'error');
            setSchemaStatus(schemaRegistryStatusCode === 200 ? 'success' : 'error');

            if (kafkaStatusCode === 200) {
                toast.success('Broker connection successful');
            } else {
                toast.error(`Broker connection failed (Status: ${kafkaStatusCode})`);
            }

            if (schemaRegistryStatusCode === 200) {
                toast.success('Schema Registry connection successful');
            } else {
                toast.error(`Schema Registry connection failed (Status: ${schemaRegistryStatusCode})`);
            }

        } catch (error) {
            setKafkaStatus('error');
            setSchemaStatus('error');
            toast.error('Connection test failed. Please check the console for details.');
            console.error("Test Connection Error:", error);
        } finally {
            setTestingConnection(false);
        }
    };

    // --- HELPERS ---
    const getStatusColor = (status) => {
        switch (status) {
            case 'success':
                return 'success.main';
            case 'error':
                return 'error.main';
            default:
                return 'grey.400';
        }
    };
    
    // --- NUEVA LÓGICA PARA DESHABILITAR EL BOTÓN ---
    const isTestConnectionDisabled = () => {
        const {
            bootstrapServer,
            schemaRegistryUrl,
            clusterId,
            deploymentType,
            securityProtocol,
            key,
            secret,
            schemaRegistryApi,
            schemaRegistryService
        } = props.formik.values;

        // Siempre deshabilitado si la prueba está en curso
        if (testingConnection) {
            return true;
        }

        // Campos base requeridos para cualquier tipo de conexión
        if (!bootstrapServer?.trim() || !schemaRegistryUrl?.trim()) {
            return true;
        }

        // Lógica para CLOUD
        if (deploymentType === 'CLOUD') {
            // Cloud requiere Cluster ID y todos los campos de seguridad
            if (!clusterId?.trim() || !key?.trim() || !secret?.trim() || !schemaRegistryApi?.trim() || !schemaRegistryService?.trim()) {
                return true;
            }
        }
        // Lógica para ONPREMISE
        else if (deploymentType === 'ONPREMISE') {
            // Si la seguridad NO está deshabilitada, requerir los campos de seguridad
            if (securityProtocol !== 'NO_SECURITY') {
                if (!key?.trim() || !secret?.trim() || !schemaRegistryApi?.trim() || !schemaRegistryService?.trim()) {
                    return true;
                }
            }
            // Si es 'NO_SECURITY', los campos base ya fueron validados.
        } else {
            return true; // Deshabilitar si no hay un deploymentType válido
        }
        
        // Si todas las validaciones pasan, el botón se habilita
        return false;
    };

    useEffect(() => {
        gtm.push({ event: 'page_view' });
    }, []);

    return (
        <div>
            <div className='row'>
                <div className='col-lg'>
                    <Typography sx={{ mt: 3, mb: 2, fontWeight: '600' }}>
                        {t('Connection Details')}
                    </Typography>
                    <Typography sx={{ mb: 2.5 }}>
                        {t('In this section you must place the data from the confluent cloud that you can obtain from the confluent site, if you have any doubts about how to do it, ')}
                        <Link href="https://youtu.be/tElrQsJY6iY" target='_blank'>
                            <FontAwesomeIcon color='#5195c8' icon={faLink} fontSize='small' />
                            {t(' click here')}
                        </Link>
                        {t('.')}
                    </Typography>

                    <Box sx={{ 
                        p: 2, 
                        mb: 3, 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 2, 
                        bgcolor: 'primary.lightest', 
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'primary.main',
                        backgroundColor: 'rgba(81, 149, 200, 0.05)'
                    }}>
                        <InfoIcon color="primary" />
                        <Typography variant="body2" sx={{ color: 'primary.dark', fontWeight: 500 }}>
                            {t('Reusable Resources: Connection details are stored as secure secrets. You can reuse these secrets across different workspaces or components.')}
                        </Typography>
                    </Box>

                    {kafkaSecrets.length > 0 && (
                        <Box sx={{ mb: 4, p: 3, border: '1px solid #e0e0e0', borderRadius: 2 }}>
                            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <KeyIcon fontSize="small" color="primary" />
                                {t('Connect using an existing Secret')}
                            </Typography>
                            
                            <FormControl fullWidth sx={{ mb: 2 }}>
                                <InputLabel id="kafka-secret-select-label">{t('Select Secret')}</InputLabel>
                                <Select
                                    labelId="kafka-secret-select-label"
                                    value={useExistingSecret ? selectedSecret : 'new'}
                                    label={t('Select Secret')}
                                    onChange={(e) => {
                                        if (e.target.value === 'new') {
                                            setUseExistingSecret(false);
                                            setSelectedSecret('');
                                            props.formik.setFieldValue('kafkaSecretId', null);
                                        } else {
                                            setUseExistingSecret(true);
                                            setSelectedSecret(e.target.value);
                                            props.formik.setFieldValue('kafkaSecretId', e.target.value);
                                            props.formik.setFieldValue('kafkaSecretName', null);
                                        }
                                    }}
                                >
                                    <MenuItem value="new" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                        {t('+ Use new connection details')}
                                    </MenuItem>
                                    {kafkaSecrets.map((secret) => (
                                        <MenuItem key={secret.id} value={secret.id}>
                                            <Box>
                                                <Typography variant="body1">{secret.secretName}</Typography>
                                                {secret.description && (
                                                    <Typography variant="caption" color="text.secondary">
                                                        {secret.description}
                                                    </Typography>
                                                )}
                                            </Box>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            
                            {useExistingSecret && selectedSecret && (
                                <Box sx={{ mt: 1 }}>
                                    <Typography variant="caption" color="success.main" sx={{ display: 'block', fontWeight: 600 }}>
                                        ✓ {t('Currently selected secret:')} {kafkaSecrets.find(s => s.id === selectedSecret)?.secretName}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {t('Manual configuration is hidden while using an existing secret.')}
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    )}
                </div>
            </div>

            {(!useExistingSecret || kafkaSecrets.length === 0) && (
                <>
                <div>
                    <Typography variant="subtitle1" sx={{ mt: 3, mb: 1, fontWeight: 'bold', color: 'primary.main' }}>
                        {t('New Secret Details')}
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mb: 4, mt: 1 }}>
                        <TextField
                            fullWidth
                            label={t('Secret Name')}
                            name='kafkaSecretName'
                            placeholder="e.g. prod-kafka-link"
                            onChange={props.formik.handleChange}
                            onBlur={props.formik.handleBlur}
                            value={props.formik.values.kafkaSecretName}
                            error={Boolean(props.formik.touched.kafkaSecretName && props.formik.errors.kafkaSecretName)}
                            helperText={(props.formik.touched.kafkaSecretName && props.formik.errors.kafkaSecretName) || t('Lowercase letters, numbers, and dashes only. Example: dev-kafka')}
                        />
                        <TextField
                            fullWidth
                            multiline
                            rows={2}
                            label={t('Secret Description (Optional)')}
                            name='kafkaSecretDescription'
                            placeholder={t('Identify this connection, e.g. "Production cluster for finance"...')}
                            onChange={props.formik.handleChange}
                            value={props.formik.values.kafkaSecretDescription}
                        />
                    </Box>

                    <FormControl>
                        <FormLabel id="demo-row-radio-buttons-group-label">Select your Confluent deployment type:</FormLabel>
                        <RadioGroup
                            value={props.formik.values.deploymentType}
                            onChange={(event) => {
                                props.formik.handleChange(event);
                                handleDeploymentTypeChange(event.target.value);
                            }}
                            name="deploymentType"
                            row
                        >
                            <FormControlLabel value="CLOUD" control={<Radio />} label="Confluent Cloud" />
                            <FormControlLabel value="ONPREMISE" control={<Radio />} label="Confluent Platform" />
                        </RadioGroup>
                    </FormControl>
                </div>

                {props.formik.values.deploymentType === 'ONPREMISE' && (
                    <div>
                        <FormControl fullWidth sx={{ mt: 3, position: 'relative', zIndex: 1 }}>
                            <InputLabel id='security-type-select-label'>{t("Security Protocol")}</InputLabel>
                            <Select
                                labelId='security-type-select-label'
                                id='securityProtocol'
                                name='securityProtocol'
                                value={props.formik.values.securityProtocol}
                                label='Security Type'
                                onChange={(e) => {
                                    props.formik.handleChange(e);
                                    handleSecurityProtocolChange(e.target.value);
                                }}
                            >
                                <MenuItem value='NO_SECURITY'>Standard</MenuItem>
                                <MenuItem value='PLAINTEXT'>PlainText</MenuItem>
                                <MenuItem value='SASL_SSL'>SASL_SSL</MenuItem>
                            </Select>
                        </FormControl>
                    </div>
                )}

            <div className='row'>
                <div className='col-lg'>
                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 3 }}>
                        <TextField
                            fullWidth
                            error={Boolean(props.formik.touched.bootstrapServer && props.formik.errors.bootstrapServer)}
                            helperText={props.formik.touched.bootstrapServer && props.formik.errors.bootstrapServer}
                            onChange={props.formik.handleChange}
                            value={props.formik.values.bootstrapServer}
                            label={t('Bootstrap Server')}
                            name='bootstrapServer'
                            type='text'
                        />
                        <CircleIcon sx={{ ml: 1, color: getStatusColor(kafkaStatus) }} />
                    </Box>
                </div>
                <div className='col-lg'>
                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 3 }}>
                        <TextField
                            fullWidth
                            error={Boolean(props.formik.touched.schemaRegistryUrl && props.formik.errors.schemaRegistryUrl)}
                            helperText={props.formik.touched.schemaRegistryUrl && props.formik.errors.schemaRegistryUrl}
                            onChange={props.formik.handleChange}
                            value={props.formik.values.schemaRegistryUrl}
                            label={t('Schema Registry Url')}
                            name='schemaRegistryUrl'
                            type='text'
                        />
                        <CircleIcon sx={{ ml: 1, color: getStatusColor(schemaStatus) }} />
                    </Box>
                </div>

                {props.formik.values.deploymentType === 'CLOUD' && (
                    <div className='col-lg'>
                        <Tooltip title="Only required when testing connection to Confluent Cloud">
                            <TextField
                                fullWidth
                                label={t('Cluster ID')}
                                name="clusterId"
                                value={props.formik.values.clusterId}
                                onChange={props.formik.handleChange}
                                sx={{ mt: 3 }}
                            />
                        </Tooltip>
                    </div>
                )}
            </div>

            {/* Los campos de seguridad se muestran si es CLOUD o si es ONPREMISE pero con seguridad seleccionada */}
            {(props.formik.values.deploymentType === 'CLOUD' || (props.formik.values.deploymentType === 'ONPREMISE' && props.formik.values.securityProtocol !== 'NO_SECURITY')) && (
                <>
                    <div className='row'>
                        <div className='col-lg'>
                            <TextField
                                fullWidth
                                error={Boolean(props.formik.touched.key && props.formik.errors.key)}
                                helperText={props.formik.touched.key && props.formik.errors.key}
                                onChange={props.formik.handleChange}
                                value={props.formik.values.key}
                                label={t('Key')}
                                name='key'
                                type='text'
                                sx={{ mt: 3 }}
                            />
                        </div>
                        <div className='col-lg'>
                            <FormControl fullWidth sx={{ mt: 3 }}>
                                <InputLabel htmlFor='outlined-adornment-secret' error={Boolean(props.formik.touched.secret && props.formik.errors.secret)}>
                                    {t('Secret')}
                                </InputLabel>
                                <OutlinedInput
                                    autoComplete='on'
                                    error={Boolean(props.formik.touched.secret && props.formik.errors.secret)}
                                    onBlur={props.formik.handleBlur}
                                    onChange={props.formik.handleChange}
                                    name='secret'
                                    value={props.formik.values.secret}
                                    type={values.showSecret ? 'text' : 'password'}
                                    id='outlined-adornment-secret'
                                    endAdornment={
                                        <InputAdornment position='end'>
                                            <IconButton aria-label='toggle secret visibility' onClick={handleClickShowSecret} onMouseDown={handleMouseDownSecret} edge='end'>
                                                {values.showSecret ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    }
                                    label={t('Secret')}
                                />
                                {props.formik.errors.secret && (
                                    <FormHelperText error>{props.formik.errors.secret}</FormHelperText>
                                )}
                            </FormControl>
                        </div>
                    </div>
                    <div className='row'>
                        <div className='col-lg'>
                            <TextField
                                fullWidth
                                error={Boolean(props.formik.touched.schemaRegistryApi && props.formik.errors.schemaRegistryApi)}
                                helperText={props.formik.touched.schemaRegistryApi && props.formik.errors.schemaRegistryApi}
                                onChange={props.formik.handleChange}
                                value={props.formik.values.schemaRegistryApi}
                                label={t('Schema Registry API Key')}
                                name='schemaRegistryApi'
                                sx={{ mt: 3 }}
                            />
                        </div>
                        <div className='col-lg'>
                            <FormControl fullWidth sx={{ mt: 3 }}>
                                <InputLabel htmlFor='outlined-adornment-schemaRegistryService' error={Boolean(props.formik.touched.schemaRegistryService && props.formik.errors.schemaRegistryService)}>
                                    {t('Schema Registry API Secret')}
                                </InputLabel>
                                <OutlinedInput
                                    autoComplete='on'
                                    error={Boolean(props.formik.touched.schemaRegistryService && props.formik.errors.schemaRegistryService)}
                                    onBlur={props.formik.handleBlur}
                                    onChange={props.formik.handleChange}
                                    name='schemaRegistryService'
                                    value={props.formik.values.schemaRegistryService}
                                    type={values1.schemaRegistryService ? 'text' : 'password'}
                                    id='outlined-adornment-schemaRegistryService'
                                    endAdornment={
                                        <InputAdornment position='end'>
                                            <IconButton aria-label='toggle schemaRegistryService visibility' onClick={handleClickShowSchemaRegistryService} onMouseDown={handleMouseDownSchemaRegistryService} edge='end'>
                                                {values1.schemaRegistryService ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    }
                                    label={t('Schema Registry API Secret')}
                                />
                                {props.formik.errors.schemaRegistryService && (
                                    <FormHelperText error>{props.formik.errors.schemaRegistryService}</FormHelperText>
                                )}
                            </FormControl>
                        </div>
                    </div>
                </>
            )}
            
            {!useExistingSecret && (
                <div className='row'>
                <div className='col-lg'>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleTestConnection}
                        disabled={isTestConnectionDisabled()}
                        sx={{ mt: 4 }}
                    >
                        {testingConnection ? <CircularProgress size={24} color="inherit" /> : 'Test Connection'}
                    </Button>
                </div>
                </div>
            )}
            </>
            )}
        </div>
    );
};