/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React, { useEffect, useState } from "react";
import { TextField, Button, Box, Select, MenuItem, InputLabel, FormControl, Snackbar, Alert, Grid, Switch, FormHelperText, Typography, Link } from '@mui/material';
import { useSettings } from "../../../../hooks/use-settings";
import { useFormik, Field, FormikProvider } from 'formik';
import * as Yup from "yup";
import NextLink from 'next/link';
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";

export const OCEditCustomer = ({ config, customerInfo, changeCustomerComponent, refreshCustomers }) => {

    const signUpValidationSchema = Yup.object().shape({
        name: Yup.string().required('Required'),
        lastname: Yup.string().required('Required'),
        email: Yup.string().email('Invalid email').required('Required'),
        phone: Yup.string().required('Required'),
        company: Yup.string().required('Required'),
        country: Yup.string().required('Required'),
    });

    const getValues = (settings) => ({
        theme: settings.theme,
    });
    const [theme, setTheme] = useState("");
    const { settings, saveSettings } = useSettings();
    const [values, setValues] = useState(getValues(settings));
    const [role, setRole] = useState("");


    useEffect(() => {
        setValues(getValues(settings));
    }, [settings]);

    const updateCustomerById = (values, actions, id) => {
        axios.put(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup/updateCustomersById/${id}`,
            {
                "firstName": values.firstName,
                "lastName": values.lastName,
                "username": values.email,
                "phone": values.phone,
                "companyname": values.companyname,
                "countryName": values.countryName,
                "used": customerInfo.used,
                "statusAccount": customerInfo.statusAccount,
            },
            config
        ).then((response) => {
            updateCustomerStatusFunc();
            setOpenAlert(true);
            setAlertMessage("The user has been succesfully updated");
        }
        ).catch((error) => {
            console.log(error);
        }).finally(() => {
            actions.setSubmitting(false);
        });
    }

    const updateCustomerStatus = (check, id) => {
        axios.put(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup/${id}/status?newStatusAccount=${check ? "ACTIVE" : "INACTIVE"}`,
            {},
            config)
            .then((response) => {
                refreshCustomers();
            }).catch((error) => {
                console.log(error);
            })
    }

    const updateCustomerStatusFunc = () => {
        updateCustomerStatus(checked, customerInfo.id);
    }

    const updateUserRole = async (username, roleName) => {
        try {
            await axios.post(
                `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup/change-role`,
                null,
                {
                    params: { username, roleName }, // Cambiamos userId por username
                    headers: config.headers,
                }
            );
            setOpenAlert(true);
            setAlertMessage(`Role successfully updated to ${roleName}`);
        } catch (error) {
            console.error("Error updating role:", error.message);
        }
    };

    const fetchUserRole = async (username) => {
        try {
            const response = await axios.get(
                `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup/user-role`,
                {
                    params: { username }, // Enviamos el username como parámetro
                    headers: config.headers,
                }
            );
            setRole(response.data); // Establecemos el rol que devuelve la API
        } catch (error) {
            console.error("Error fetching user role:", error);
            setRole("ROLE_USER"); // Valor por defecto en caso de error
        }
    };


    const handleRoleChange = (event) => {
        setRole(event.target.value); // Update the selected role
    };


    const [openAlert, setOpenAlert] = React.useState(false);
    const [alertMessage, setAlertMessage] = React.useState('');
    const [checked, setChecked] = useState(true);

    const handleSwitchButton = (check) => {
        if (customerInfo.statusAccount !== "PENDING") {
            if (customerInfo.statusAccount == "ACTIVE") {
                setChecked(true);

            } else if (customerInfo.statusAccount == "INACTIVE") {
                setChecked(false)

            }
        }

    }

    useEffect(() => {
        handleSwitchButton(checked);
        fetchUserRole(customerInfo.email); // Usamos el campo email como username
    }, [settings, checked, customerInfo.email]);

    const handleSwitchChange = (checked) => {
        setChecked(checked);

    };

    const handleCloseAlert = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setOpenAlert(false);
    };

    const formik = useFormik({
        initialValues: {
            "email": customerInfo.email,
            "companyname": customerInfo.companyname,
            "firstName": customerInfo.firstName,
            "lastName": customerInfo.lastName,
            "phone": customerInfo.phone,
            "countryName": customerInfo.countryName,
            "email": customerInfo.email,
        },
        validationSchema: Yup.object().shape({
            firstName: Yup.string().required('Required'),
            lastName: Yup.string().required('Required'),
            email: Yup.string().required('Required'),
            phone: Yup.string().required('Required'),
            companyname: Yup.string().required('Required'),
            countryName: Yup.string().required('Required'),
            statusAccount: Yup.string()
        }),
        onSubmit: (values, actions) => {
            updateCustomerById(values, actions, customerInfo.id);
            updateUserRole(customerInfo.email, role);
        },
    });

    return (
        <>
            <Box sx={{ mb: 5 }}>
                <Link
                    color="textPrimary"
                    component="a"
                    position={"relative"}
                    href="#"
                    sx={{
                        alignItems: "center",
                        display: "flex",
                    }}
                    onClick={() => changeCustomerComponent("customers")}
                >
                    <FontAwesomeIcon
                        icon={faArrowLeft}
                        fontSize="small"
                        position={"relative"}
                        sx={{ mr: 4 }}
                    />
                    <div style={{ display: "flex", alignItems: "baseline" }}>
                        <Typography variant="subtitle2">&nbsp;</Typography>
                        <Typography variant="subtitle2"> Back</Typography>
                    </div>
                </Link>
            </Box>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    "& > :not(style)": { m: 1 },
                    marginBottom: "40px",
                }}
            >
                <h2><strong>{customerInfo.firstName}</strong></h2>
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
                        paddingLeft: '30px',
                        paddingTop: "30px",

                    }}
                >
                    <h5><strong>Edit customer</strong></h5>


                </Box>
                <Box
                    sx={{
                        minHeight: '115%',
                        maxHeight: '150%',
                        width: "100%",
                        background: values.theme === "light" ? "#ffffff" : "#111827",
                        borderRadius: "10px",
                        marginTop: "25px",
                        overflow: ''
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
                                <Grid item xs={12}>
                                    <FormControl fullWidth>
                                        <InputLabel id="role-label">Role</InputLabel>
                                        <Select
                                            labelId="role-label"
                                            defaultValue={role}
                                            value={role}
                                            onChange={handleRoleChange}
                                        >
                                            <MenuItem value="ROLE_USER">OneConnect user</MenuItem>
                                            <MenuItem value="ROLE_ADMIN">Admin user</MenuItem>
                                            <MenuItem value="ROLE_USER_LICENSE">DataSyncHub user</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </Grid>

                            <Box
                                sx={{

                                    width: "100%",
                                    background: values.theme === "light" ? "#ffffff" : "#111827",
                                    borderRadius: "10px",
                                    marginTop: "25px",
                                    padding: "20px",
                                }}
                            >
                                <Typography variant="h6">Deactivate account</Typography>
                                <Box sx={{ display: "flex", alignItems: "center" }}>
                                    {/* <Typography variant="subtitle2" sx={{ marginRight: "auto" }}>Lorem ipsum dolor asit met</Typography> */}
                                    <Switch checked={checked}
                                        onChange={(event) => {
                                            handleSwitchChange(event.target.checked);
                                        }}
                                        sx={{ marginLeft: "auto" }}
                                        inputProps={{ "aria-label": 'controlled' }}
                                    />

                                </Box>
                            </Box>



                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'flex-end',
                                    gap: 1,
                                    marginTop: 2,
                                    padding: "10px"
                                }}
                            >
                                <Button variant="contained" size="small" type="submit" disabled={formik.isSubmitting}>
                                    {formik.isSubmitting ? 'Updating...' : 'Update'}
                                </Button>
                            </Box>
                        </Box>
                        <Snackbar open={openAlert} autoHideDuration={6000} onClose={handleCloseAlert}>
                            <Alert onClose={handleCloseAlert} severity="success" sx={{ width: '100%' }}>
                                {alertMessage}
                            </Alert>
                        </Snackbar>
                    </FormikProvider>
                </Box>
            </Box>

        </>
    );
}
