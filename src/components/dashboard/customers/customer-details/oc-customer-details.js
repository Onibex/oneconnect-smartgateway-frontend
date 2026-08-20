/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React, { useEffect, useState } from 'react';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Link, Typography, Tab, Tabs, Button, Divider, Snackbar, Alert } from '@mui/material';
import { useSettings } from '../../../../hooks/use-settings';
import axios from 'axios';
import { OCCustomerWorkspaces } from './workspace-details/customer-workspaces';
import AddIcon from '@mui/icons-material/Add';
import { t } from 'i18next';
import { useRouter } from 'next/router';

export const OCCustomersDetails = () => {
    const getValues = (settings) => ({
        theme: settings.theme,
    });
    const [theme, setTheme] = useState("");
    const { settings, saveSettings } = useSettings();
    const [values, setValues] = useState(getValues(settings));
    const [tabValue, setTabValue] = useState(0);
    const [customerInfo, setCustomerInfo] = useState(() => {
        try {
            if (typeof window !== 'undefined') {
                const stored = sessionStorage.getItem('currentUserInfo');
                return stored ? JSON.parse(stored) : null;
            }
            return null;
        } catch {
            return null;
        }
    });
    const customerEmail = customerInfo?.email || '';
    const customerStatus = customerInfo?.statusAccount || '';
    const [openAlert, setOpenAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');

    const router = useRouter();
    const query = router.query;

    
    useEffect(() => {
        try {
            const stored = sessionStorage.getItem('currentUserInfo');
            if (stored) {
                setCustomerInfo(JSON.parse(stored));
            } else {
                router.push('/dashboard/admin/users');
            }
        } catch (e) {
            router.push('/dashboard/admin/users');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: ''
    });

    useEffect(() => {
        setValues(getValues(settings));
    }, [settings]);

    useEffect(() => {
        if (!customerInfo) {
            router.push('/dashboard/admin/users');
        }
    }, [customerInfo, router]);


    const config = {
        headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
    };

    // ... (El resto de tus funciones se mantienen igual)
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setSnackbar({ ...snackbar, open: false });
    };

    const handleCloseAlert = (reason) => {
        if (reason === "clickaway") {
            return;
        }
        setOpenAlert(false);
    };

    const showAlert = (message) => {
        setAlertMessage(message);
        setOpenAlert(true);
    };

    const acceptCustomer = (id) => {
        axios.put(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup/${id}/status?newStatusAccount=ACTIVE`,
            {},
            config)
            .then(async (response) => {

                showAlert("Customer succesfully saved");
                setTimeout(() => {
                    router.push(`/dashboard/admin/users`);
                }, 2000);
            }

            ).catch((error) => {
                console.log(error);
            })
    }

    const deleteAccount = (email, id, used) => {
        {
            used ?
                axios.get(
                    `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup/getusers?username=${email}`,
                    config
                ).then((response) => {
                    const userId = response.data.id;
                    const presignupId = customerInfo.id;

                    axios.delete(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup/deleteAccount?idUser=${userId}&username=${email}&idPresignup=${presignupId}`,
                        config
                    ).then(() => {

                        showAlert("Customer succesfully deleted");

                        setTimeout(() => {
                            router.push(`/dashboard/admin/users`);
                        }, 2000);
                    })
                        .catch((error) => {
                            setSnackbar({
                                open: true,
                                message: 'Failed to delete customer'
                            });
                            console.log(error);
                        });
                }).catch((error) => {
                    console.log(error);
                })
                :
                axios.delete(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup/deletePresignup/${id}`,
                    config
                ).then(() => {

                    showAlert(customerInfo.statusAccount == 'PENDING' ? 'Customer has been succesfully rejected' : 'Customer has been succesfully deleted')

                    setTimeout(() => {
                        refreshCustomers();
                        changeCustomerComponent("customers");
                    }, 2000);
                })
                    .catch((error) => {
                        setSnackbar({
                            open: true,
                            message: 'Failed to delete customer'
                        });
                        console.log(error);
                    });
        }
    };

    if (!customerInfo) {
        return null;
    }

const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  try {
    const stored = sessionStorage.getItem('currentUserInfo');
    if (stored) {
      setCustomerInfo(JSON.parse(stored));
    } else {
      router.push('/dashboard/admin/users');
    }
  } catch {
    router.push('/dashboard/admin/users');
  } finally {
    setIsLoading(false);
  }
}, []);


    return (
        <>
            {/* CAMBIO: Se ajusta el padding y márgenes para mejor visualización en móvil */}
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "start",
                    padding: { xs: 2, md: 0 }, // Añade padding en móvil, lo quita en desktop
                    paddingLeft: { md: "10px" },
                    mb: 4, // mb es margin-bottom, usando el theme spacing
                }}
            >
                <Box sx={{ mb: 3 }}>
                    <Link
                        color="textPrimary"
                        component="a"
                        href="#"
                        sx={{
                            alignItems: "center",
                            display: "flex",
                        }}
                        onClick={() => router.push(`/dashboard/admin/users`)}
                    >
                        <FontAwesomeIcon
                            icon={faArrowLeft}
                            fontSize="small"
                            sx={{ mr: 1 }} // Usar unidades de spacing de MUI
                        />
                        <Typography variant="subtitle2">Back</Typography>
                    </Link>
                </Box>

                {/* CAMBIO: Encabezado responsive */}
                <Box
                    sx={{
                        display: "flex",
                        width: '100%',
                        // En móvil (xs): se apilan verticalmente, alineados a la izquierda
                        flexDirection: { xs: 'column', sm: 'row' },
                        alignItems: { xs: 'flex-start', sm: 'flex-end' },
                        // En pantallas pequeñas (sm y más): se ponen en fila, con espacio entre ellos
                        justifyContent: { xs: 'flex-start', sm: 'space-between' },
                        gap: 2, // Espacio uniforme entre elementos
                        mb: 4,
                    }}
                >
                    <Box>
                        <Typography variant='h4' component="h2"><strong>{`${customerInfo.firstName} ${customerInfo.lastName}`}</strong></Typography>
                    </Box>

                    {customerStatus === 'PENDING' && (
                        <Box display={"flex"} gap={2} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                            <Button variant='outlined'
                                color='error'
                                onClick={() => deleteAccount(customerEmail, customerInfo.id, customerInfo.used)}
                                sx={{ flexGrow: 1 }} // Para que ambos botones ocupen el mismo espacio en móvil
                            >
                                {t("Reject")}
                            </Button>
                            <Button
                                variant='contained'
                                size='large'
                                startIcon={<AddIcon />}
                                onClick={() => acceptCustomer(customerInfo.id)}
                                sx={{ flexGrow: 1 }}
                            >
                                {t("Accept")}
                            </Button>
                        </Box>
                    )}
                </Box>
            </Box>

            <Tabs
                value={tabValue}
                onChange={handleTabChange}
                variant="scrollable"
                scrollButtons="auto"
                aria-label="Customer details tabs"
                sx={{
                    borderBottom: 1,
                    borderColor: 'divider',
                    width: "100%"
                }}
            >
                <Tab label="Details" />
                <Tab label="SAP Links" />
            </Tabs>

            <Box sx={{ p: { xs: 2, md: 3 } }}>
                {tabValue === 0 && (
                    <Box>
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 4
                            }}
                        >
                            <Box
                                sx={{
                                    borderRadius: '5px',
                                    width: { xs: '100%', md: '60%', lg: '40%' },
                                    background: values.theme === "light" ? "#ffffff" : "#111827",
                                    boxShadow: 1,
                                }}
                            >
                                <Typography sx={{ p: 2.5, pb: 1, fontWeight: 'bold' }} variant='h5'>Basic details</Typography>
                                <Divider />

                                <Box sx={{ p: 2.5 }}>
                                    <Typography variant='h6'>Email</Typography>
                                    <Typography variant='subtitle1' sx={{ wordBreak: 'break-word' }}>
                                        {customerInfo.email}
                                    </Typography>
                                </Box>
                                <Divider />

                                <Box sx={{ p: 2.5 }}>
                                    <Typography variant='h6'>Phone</Typography>
                                    <Typography variant='subtitle1'>{customerInfo.phone}</Typography>
                                </Box>
                                <Divider />

                                <Box sx={{ p: 2.5 }}>
                                    <Typography variant='h6'>Company</Typography>
                                    <Typography variant='subtitle1'>{customerInfo.companyname}</Typography>
                                </Box>
                                <Divider />

                                <Box sx={{ p: 2.5 }}>
                                    <Typography variant='h6'>Country</Typography>
                                    <Typography variant='subtitle1'>{customerInfo.countryName}</Typography>
                                </Box>
                            </Box>

                            {customerStatus !== 'PENDING' && (
                                <Box
                                    sx={{
                                        borderRadius: '5px',
                                        width: { xs: '100%', md: '60%', lg: '40%' },
                                        background: values.theme === "light" ? "#ffffff" : "#111827",
                                        boxShadow: 1,
                                    }}
                                >
                                    <Box sx={{ p: 2.5 }}>
                                        <Typography sx={{ fontWeight: 'bold' }} variant='h5'>Data Management</Typography>
                                        <Typography variant='body2' sx={{ mt: 1 }}>
                                            <strong>Note:</strong> if you delete this account, it cannot be recovered.
                                        </Typography>
                                    </Box>
                                    <Divider />
                                    <Box sx={{ p: 2.5, pt: 1.5 }}>
                                        <Button
                                            variant='outlined'
                                            color='error'
                                            onClick={() => deleteAccount(customerEmail, customerInfo.id, customerInfo.used)}
                                        >
                                            Delete Account
                                        </Button>
                                    </Box>
                                </Box>
                            )}
                        </Box>

                        <Snackbar open={openAlert} autoHideDuration={6000} onClose={handleCloseAlert}>
                            <Alert onClose={handleCloseAlert} severity="success" sx={{ width: "100%" }}>
                                {alertMessage}
                            </Alert>
                        </Snackbar>
                        <Snackbar
                            open={snackbar.open}
                            autoHideDuration={7000}
                            onClose={handleCloseSnackbar}
                            message={snackbar.message}
                            action={
                                <React.Fragment>
                                    <Button color="secondary" size="small" onClick={handleCloseSnackbar}>
                                        CLOSE
                                    </Button>
                                </React.Fragment>
                            }
                        />

                    </Box>
                )}
                {tabValue === 1 && (
                    <Box>
                        <OCCustomerWorkspaces customerEmail={customerEmail} customerStatus={customerStatus} />
                    </Box>
                )}
            </Box>
        </>
    );
}