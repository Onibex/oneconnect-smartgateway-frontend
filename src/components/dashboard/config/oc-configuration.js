/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React, { useEffect, useState } from "react";
import { TextField, Box, Grid, Typography, Tab, Tabs, Button, Divider } from '@mui/material';
import { useSettings } from "../../../hooks/use-settings";
import PropTypes from 'prop-types';
import axios from "axios";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";
import { WorkspaceAccess } from "./oc-configuration.workspace-access";
import KeyIcon from '@mui/icons-material/Key';
import InfoIcon from '@mui/icons-material/Info';
import DeleteIcon from '@mui/icons-material/Delete';
import { Chip } from "@mui/material";
import swal from "sweetalert2";

const CustomTabPanel = (props) => {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`simple-tabpanel-${index}`}
            aria-labelledby={`simple-tab-${index}`}
            {...other}
        >
            {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
        </div>
    );
}

CustomTabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.number.isRequired,
    value: PropTypes.number.isRequired,
};

function a11yProps(index) {
    return {
        id: `simple-tab-${index}`,
        'aria-controls': `simple-tabpanel-${index}`,
    };
}


export const OcDisplayConfiguration = () => {


    const router = useRouter();
    const query = router.query;
    var workSpaceId = query.workspaceId;
    var workspaceName = query.workspaceName;
    const enableWorkspaceCreation = process.env.NEXT_PUBLIC_ENABLE_WORKSPACE_CREATION === 'true';

    const config = {
        headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
    };

    const getValues = (settings) => ({
        theme: settings.theme,
    });

    const { t } = useTranslation();

    const { settings, saveSettings } = useSettings();
    const [values, setValues] = useState(getValues(settings));
    const [workspace, setWorkspace] = useState({
        "id": "",
        "topicPrefix": "",
        "companyEmail": "",
        "sapEnvironment": "",
        "oneConnectPassword": "",
        "oneConnectUser": "",
        "requestsMemory": "",
        "requestsCpu": "",
        "limitsMemory": "",
        "limitsCpu": "",
        "kafkaConfiguration": {
            "workspaceId": "",
            "kafkaAddress": "",
            "partition": "",
            "replicas": "",
            "retention": "",
            "connectionKey": "",
            "connectionSecret": "",
            "schemaRegistryUrl": "",
            "schemaRegistryPassword": "",
            "deploymentType": "",
            "securityProtocol": ""
        }
    }
    );
    const [schemaRegistryPassword, setSchemaRegistryPassword] = useState("");
    const [kafkaConnectDeployment, setKafkaConnectDeployment] = useState(null);
    const [loadingKafkaConnect, setLoadingKafkaConnect] = useState(true);

    useEffect(() => {
        setValues(getValues(settings));
    }, [settings]);


    const [value, setValue] = React.useState(0);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const getKafkaConnectDeployment = async () => {
        if (!workSpaceId) {
            setLoadingKafkaConnect(false);
            return;
        }
        setLoadingKafkaConnect(true);
        axios.get(
            `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connect-deployment/${workSpaceId}`,
            config
        ).then((response) => {
            setKafkaConnectDeployment(response.data?.id ? response.data : null);
        }).catch((error) => {
            if (error.response?.status !== 404) {
                console.error('Error fetching Kafka Connect deployment:', error);
            }
            setKafkaConnectDeployment(null);
        }).finally(() => {
            setLoadingKafkaConnect(false);
        });
    };

    const handleDeleteKafkaConnect = () => {
        swal.fire({
            title: t('Are you sure?'),
            text: t('This will delete the Kafka Connect deployment and all its running connectors in Kubernetes!'),
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: t('Yes, delete it!'),
            cancelButtonText: t('No, cancel'),
            confirmButtonColor: '#d33',
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await axios.delete(
                        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connect-deployment/${kafkaConnectDeployment.id}`,
                        config
                    );
                    swal.fire({
                        title: t('Deleted!'),
                        text: t('Kafka Connect deployment has been deleted successfully.'),
                        icon: 'success',
                        timer: 2000,
                        showConfirmButton: false
                    });
                    getKafkaConnectDeployment(); // Refresh settings tab
                } catch (error) {
                    console.error('Error deleting Kafka Connect deployment:', error);
                    swal.fire({
                        title: t('Error'),
                        text: t('Failed to delete Kafka Connect: ') + (error.response?.data?.errors || error.message),
                        icon: 'error'
                    });
                }
            }
        });
    };

    const getWorkspaceConfiguration = async () => {
        axios.get(
            `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/workspace/${workSpaceId}`,
            config
        ).then((response) => {
            const workspaceData = {
                ...response.data,
                kafkaConfiguration: response.data.kafkaConfiguration || {
                    "workspaceId": "",
                    "kafkaAddress": "",
                    "partition": "",
                    "replicas": "",
                    "retention": "",
                    "connectionKey": "",
                    "connectionSecret": "",
                    "schemaRegistryUrl": "",
                    "schemaRegistryPassword": "",
                    "deploymentType": "",
                    "securityProtocol": ""
                },
            };

            setWorkspace(workspaceData);

            if (workspaceData.kafkaConfiguration.schemaRegistryPassword) {
                setSchemaRegistryPassword(workspaceData.kafkaConfiguration.schemaRegistryPassword);
            }
        })
    };

    const [apiKey, apiSecret] = (schemaRegistryPassword || "").split(':');

    useEffect(() => {
        getWorkspaceConfiguration();
        getKafkaConnectDeployment();
    }, [workSpaceId, workspaceName])

    let configTabIndex = 0;
    const sapLinkSettingsTab = configTabIndex++;
    const kafkaSettingsTab = configTabIndex++;
    const topicSettingsTab = configTabIndex++;
    const kubernetesSettingsTab = enableWorkspaceCreation ? configTabIndex++ : -1;
    const kafkaConnectSettingsTab = configTabIndex++;
    const accessTab = configTabIndex++;

    return (
        <>
            <Typography variant="h3" component="h1" sx={{ mb: 2 }}>
                {workspaceName}
            </Typography>

            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs
                    value={value}
                    onChange={handleChange}
                    variant="scrollable"
                    scrollButtons="auto"
                    allowScrollButtonsMobile
                    aria-label="Workspace settings tabs"
                >
                    <Tab label="SAP Link settings" {...a11yProps(sapLinkSettingsTab)} />
                    <Tab label="Kafka settings" {...a11yProps(kafkaSettingsTab)} />
                    <Tab label="Topic settings" {...a11yProps(topicSettingsTab)} />
                    {enableWorkspaceCreation && <Tab label="Kubernetes settings" {...a11yProps(kubernetesSettingsTab)} />}
                    <Tab label={t('Configured Kafka Connect for this SAP Link')} {...a11yProps(kafkaConnectSettingsTab)} />
                    <Tab label="SAP Link access" {...a11yProps(accessTab)} />
                </Tabs>
            </Box>

            <Box
                sx={{
                    width: "100%",
                    background: values.theme === "light" ? "#ffffff" : "#111827",
                    borderRadius: "10px",
                    mt: 4,
                    p: { xs: 2, md: 3 },
                }}
            >
                <CustomTabPanel value={value} index={sapLinkSettingsTab}>
                    <Typography variant="h5" sx={{ mb: 2 }}>SAP Link Settings</Typography>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth disabled value={workspace.sapEnvironment} label={t('SAP environment')} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth disabled value={workspace.topicPrefix} label={t('Topic prefix')} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth disabled value={workspace.oneConnectUser} label={t('Workspace username')} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth disabled value={workspace.oneConnectPassword} label={t('Workspace password')} />
                        </Grid>
                    </Grid>
                </CustomTabPanel>

                <CustomTabPanel value={value} index={kafkaSettingsTab}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Typography variant="h5">{t('Kafka settings')}</Typography>
                        {(workspace.kafkaSecretName || workspace.kafkaSecretId) && (
                            <Chip 
                                icon={<KeyIcon style={{ color: 'white', fontSize: 'small' }} />} 
                                label={t('Managed by Secret')} 
                                color="success" 
                                size="small"
                                sx={{ fontWeight: 'bold' }}
                            />
                        )}
                    </Box>

                    {(workspace.kafkaSecretName || workspace.kafkaSecretId) ? (
                        <Box sx={{ 
                            p: 3, 
                            border: '1px solid', 
                            borderColor: 'success.light', 
                            borderRadius: 2, 
                            bgcolor: 'success.lightest',
                            backgroundColor: 'rgba(76, 175, 80, 0.05)',
                            mb: 3
                        }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                <KeyIcon color="success" />
                                <Typography variant="h6" color="success.main">
                                    {t('Resource Managed via Secret')}
                                </Typography>
                            </Box>
                            <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
                                {t('This SAP Link connection is securely managed through a kubernetes secret.')}
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <TextField 
                                        fullWidth 
                                        disabled 
                                        label={t('Secret Name')} 
                                        value={workspace.kafkaSecretName || workspace.kafkaSecretId} 
                                        variant="filled"
                                    />
                                </Grid>
                                {workspace.kafkaConfiguration.kafkaAddress && (
                                    <Grid item xs={12}>
                                        <TextField fullWidth disabled value={workspace.kafkaConfiguration.kafkaAddress} label={t('Kafka Broker addresses')} variant="filled" />
                                    </Grid>
                                )}
                            </Grid>
                        </Box>
                    ) : (
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField fullWidth disabled value={workspace.kafkaConfiguration.kafkaAddress} label={t('Kafka Broker addresses')} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={workspace.kafkaConfiguration.securityProtocol} label={t('Security protocol')} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={workspace.kafkaConfiguration.connectionKey} label={t('Connection key')} type='number' />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={workspace.kafkaConfiguration.connectionSecret} label={t('Connection secret')} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={workspace.kafkaConfiguration.schemaRegistryUrl} label={t('Schema registry url')} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={apiKey} label={t('Schema registry API key')} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={apiSecret} label={t('Schema registry API secret')} />
                            </Grid>
                        </Grid>
                    )}
                </CustomTabPanel>

                <CustomTabPanel value={value} index={topicSettingsTab}>
                    <Typography variant="h5" sx={{ mb: 2 }}>{t('Topic settings')}</Typography>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth disabled value={workspace.kafkaConfiguration.partition} label={t('Number of partitions')} type='number' />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth disabled value={workspace.kafkaConfiguration.replicas} label={t('Number of replicas')} type='number' />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth disabled value={workspace.kafkaConfiguration.retention} label={t('Retention period')} />
                        </Grid>
                    </Grid>
                </CustomTabPanel>

                {enableWorkspaceCreation && (
                    <CustomTabPanel value={value} index={kubernetesSettingsTab}>
                        <Typography variant="h5" sx={{ mb: 2 }}>Kubernetes settings</Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={workspace.requestsCpu} label={t('Request CPU')} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={workspace.requestsMemory} label={t('Request memory')} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={workspace.limitsCpu} label={t('Limits CPU')} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={workspace.limitsMemory} label={t('Limits memory')} />
                            </Grid>
                        </Grid>
                    </CustomTabPanel>
                )}

                <CustomTabPanel value={value} index={kafkaConnectSettingsTab}>
                    <Typography variant="h5" sx={{ mb: 2 }}>
                        {t('Configured Kafka Connect for this SAP Link')}
                    </Typography>
                    {loadingKafkaConnect ? (
                        <Typography color="text.secondary">{t('Loading...')}</Typography>
                    ) : kafkaConnectDeployment ? (
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={kafkaConnectDeployment.deploymentName || ''} label={t('Deployment name')} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={kafkaConnectDeployment.status || ''} label={t('Status')} />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField fullWidth disabled value={kafkaConnectDeployment.serviceUrl || ''} label={t('Service URL')} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField fullWidth disabled value={kafkaConnectDeployment.kafkaSecretId || ''} label={t('Kafka Secret ID')} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    disabled
                                    value={kafkaConnectDeployment.createdAt ? new Date(kafkaConnectDeployment.createdAt).toLocaleString() : ''}
                                    label={t('Created at')}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Divider sx={{ my: 2 }} />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    <Button
                                        variant="contained"
                                        color="error"
                                        startIcon={<DeleteIcon />}
                                        onClick={handleDeleteKafkaConnect}
                                    >
                                        {t('Delete Kafka Connect')}
                                    </Button>
                                </Box>
                            </Grid>
                        </Grid>
                    ) : (
                        <Typography color="text.secondary">
                            {t('Kafka Connect is not configured for this SAP Link yet. Configure it from the workspace Add menu.')}
                        </Typography>
                    )}
                </CustomTabPanel>

                <CustomTabPanel value={value} index={accessTab}>
                    <WorkspaceAccess workspaceId={workSpaceId} />
                </CustomTabPanel>
            </Box>
        </>
    );
};