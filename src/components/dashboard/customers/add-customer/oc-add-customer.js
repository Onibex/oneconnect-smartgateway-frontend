/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React, { useEffect, useState } from "react";
import { TextField, Button, Box, Select, MenuItem, InputLabel, FormControl, Snackbar, Alert, Grid, FormHelperText, Typography, Link, Checkbox, FormControlLabel } from '@mui/material';
import { useSettings } from "../../../../hooks/use-settings";
import { useFormik, Field, FormikProvider } from 'formik';
import * as Yup from "yup";
import toast from 'react-hot-toast';
import NextLink from 'next/link';
import axios from "axios";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";


export const OcAddCustomer = () => {

    const config = {
        headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
    };

    const getValues = (settings) => ({
        theme: settings.theme,
    });

    const { t } = useTranslation();

    const [theme, setTheme] = useState("");
    const { settings, saveSettings } = useSettings();
    const [values, setValues] = useState(getValues(settings));
    const [row, setRows] = useState([]);
    const [userState, setUserState] = useState("");
    const [filteredUser, setFilteredUser] = useState("");
    const [country, setCountry] = useState("");

    useEffect(() => {
        setValues(getValues(settings));
    }, [settings]);

    const [openAlert, setOpenAlert] = React.useState(false);
    const [alertMessage, setAlertMessage] = React.useState('');

    const addCustomerApi = async (values, actions) => {
        axios.post(
            `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup`,
            {
                "username": values.email,
                "companyname": values.companyname,
                "firstName": values.firstName,
                "lastName": values.lastName,
                "phone": values.phone,
                "countryName": values.countryName,
                "statusAccount": values.statusAccount
            },
            config
        ).then(() => {
            actions.resetForm("");
            showAlert("User added succesfully");
        }).catch((error) => {
            let showError = error.response.status == 400 ? "email already taken" : error;
            console.log(error.response.status);
            toast.error(t('An error occurred: ') + showError)
        })
    };


    const handleCloseAlert = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setOpenAlert(false);
    };

    const showAlert = (message) => {
        setAlertMessage(message);
        setOpenAlert(true);
    };

    const formik = useFormik({
        initialValues: {
            "email": "",
            "companyname": "",
            "firstName": "",
            "lastName": "",
            "phone": "",
            "countryName": "",
            "statusAccount": "PENDING",
        },
        validationSchema: Yup.object().shape({
            firstName: Yup.string().required('Required'),
            lastName: Yup.string().required('Required'),
            email: Yup.string().required('Required'),
            phone: Yup.string().required('Required'),
            companyname: Yup.string().required('Required'),
            countryName: Yup.string().required('Required'),
        }),
        onSubmit: async (values, actions) => {
            addCustomerApi(values, actions)
        },
    });

    return (
        <>
            <Box sx={{ mb: 5 }}>
                <Link
                    color="textPrimary"
                    component="a"
                    position={"relative"}
                    href="/dashboard/admin/users"
                    sx={{
                        alignItems: "center",
                        display: "flex",
                    }}
                >
                    <FontAwesomeIcon
                        icon={faArrowLeft}
                        fontSize="small"
                        position={"relative"}
                        sx={{ mr: 4 }}
                    />
                    <div style={{ display: "flex", alignItems: "baseline" }}>
                        <Typography variant="subtitle2">&nbsp;</Typography>
                        <Typography variant="subtitle2"> Users</Typography>
                    </div>
                </Link>
            </Box>

            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    "& > :not(style)": { m: 1 },
                }}
            >
                <h1>Add user</h1>
            </Box>
            <Box
                sx={{
                    height: 400,
                    width: "100%",
                    background: values.theme === "light" ? "#ffffff" : "#111827",
                    borderRadius: "10px",
                    marginTop: "25px"
                }}
            >
                <Box
                    sx={{
                        marginTop: '50px',
                        padding: "30px",
                        paddingBottom: '1px'
                    }}
                >
                    <h5>Add user</h5>
                </Box>
                <Box
                    sx={{
                        minHeight: '85%',
                        width: "100%",
                        background: values.theme === "light" ? "#ffffff" : "#111827",
                        borderRadius: "10px",
                        marginTop: "25px",
                        overflow: 'hidden'
                    }}
                >
                    <FormikProvider value={formik}>
                        <Box
                            component="form"
                            onSubmit={formik.handleSubmit}
                            sx={{
                                marginTop: 3,
                                paddingX: 3,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 2,
                            }}
                        >
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <TextField {...formik.getFieldProps('firstName')} label="First Name" fullWidth error={formik.touched.firstName && Boolean(formik.errors.firstName)} helperText={formik.touched.firstName && formik.errors.firstName} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField {...formik.getFieldProps('lastName')} label="Last Name" fullWidth error={formik.touched.lastName && Boolean(formik.errors.lastName)} helperText={formik.touched.lastName && formik.errors.lastName} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField {...formik.getFieldProps('email')} label="Email" fullWidth error={formik.touched.email && Boolean(formik.errors.email)} helperText={formik.touched.email && formik.errors.email} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField {...formik.getFieldProps('phone')} label="Phone" fullWidth error={formik.touched.phone && Boolean(formik.errors.phone)} helperText={formik.touched.phone && formik.errors.phone} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField {...formik.getFieldProps('companyname')} label="Company" fullWidth error={formik.touched.companyname && Boolean(formik.errors.companyname)} helperText={formik.touched.companyname && formik.errors.companyname} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormControl fullWidth>
                                        <InputLabel id="country-label">Country</InputLabel>
                                        <Select
                                            labelId="country-label"
                                            label="Country"
                                            {...formik.getFieldProps('countryName')}
                                            error={formik.touched.countryName && Boolean(formik.errors.countryName)}
                                        >
                                            <MenuItem value="USA">USA</MenuItem>
                                        </Select>
                                        {formik.touched.countryName && formik.errors.countryName && (
                                            <FormHelperText error>{formik.errors.countryName}</FormHelperText>
                                        )}
                                    </FormControl>
                                </Grid>
                                
                            </Grid>
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'flex-end',
                                    gap: 1,
                                    marginTop: 2,
                                    marginBottom: 5
                                }}
                            >

                                <Button variant="contained" size="medium" type="submit" disabled={formik.isSubmitting}>
                                    {formik.isSubmitting ? 'Adding...' : 'Add'}
                                </Button>
                            </Box>
                        </Box>
                        <Snackbar open={openAlert} onClose={handleCloseAlert}>
                            <Alert onClose={handleCloseAlert} severity="success" sx={{ width: '100%' }}>
                                {alertMessage}
                            </Alert>
                        </Snackbar>
                    </FormikProvider>

                </Box>
            </Box>
        </>
    );
};