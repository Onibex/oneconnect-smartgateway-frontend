/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React, { act, useEffect, useState } from "react";
import { TextField, Button, Box, Select, MenuItem, InputLabel, FormControl, Snackbar, Alert, Grid, FormHelperText, Typography, Link, Checkbox, FormControlLabel, FormGroup, Switch, IconButton, Chip, Modal, CardContent, Card } from '@mui/material';
import { useSettings } from "../../../../hooks/use-settings";
import { useFormik, Field, FormikProvider } from 'formik';
import * as Yup from "yup";
import toast from 'react-hot-toast';
import NextLink from 'next/link';
import axios from "axios";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCopy, faLink, faPaperPlane } from "@fortawesome/free-solid-svg-icons";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import CopyToClipboard from "react-copy-to-clipboard";
import Swal from "sweetalert2";
import { useRouter } from "next/router";
import { connectorMapping } from "../../../../utils/connectorMapping";
import { descargarArchivoTXT } from "../../new-workspace/step-labels/DownloadFiles";


export const AddConnectorLicense = () => {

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
    const [dateValue, setDateValue] = useState(null);
    const [connectorClasses, setConnectorClasses] = useState([]);

    useEffect(() => {
        setValues(getValues(settings));
    }, [settings]);

    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const [licenseResponse, setLicenseResponse] = useState("");
    const router = useRouter();
    const query = router.query;
    const dataSyncHubId = query.id;

    const addConnectorLicense = async (values, actions) => {
        const dataSyncHubId = router.query.id;

        axios.post(
            `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}${process.env.NEXT_PUBLIC_CONNECTOR_LICENSE_PATH_API}`,
            {
                name: values.name,
                dataSyncHubUrl: values.dataSyncHubUrl,
                dataSyncHubId: dataSyncHubId,
                expirationDate: values.expirationDate,
                connectorClass: values.connectorClass,
                description: values.description,
            },
            config
        )
            .then((response) => {
                actions.resetForm();
                setLicenseResponse(response.data);
                handleOpen();
            })
            .catch((error) => {
                const showError = error.response?.data?.message || "An unexpected error occurred";
                console.error(error.response?.status);
                toast.error(t('An error occurred: ') + showError);
            });
    }

    const getConnectorClasses = async (values, actions) => {
        const dataSyncHubId = router.query.id;

        axios.get(
            `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}/connectorclass`,
            config
        )
            .then((response) => {
                setConnectorClasses(response.data);


            })
            .catch((error) => {
                const showError = error.response?.data?.message || "An unexpected error occurred";
                console.error(error.response?.status);
                toast.error(t('An error occurred: ') + showError);
            });
    }

    useEffect(() => {
        getConnectorClasses();
    }, []);

    const formik = useFormik({
        initialValues: {
            name: "",
            dataSyncHubUrl: "",
            dataSyncHubId: dataSyncHubId,
            expirationDate: "",
            connectorClass: null,
            description: "",
        },
        validationSchema: Yup.object().shape({
            name: Yup.string()
                .required("The connector name is mandatory."),
            dataSyncHubUrl: Yup.string()
                .required("The URL is mandatory."),
            expirationDate: Yup.string()
                .required("Expiration date is mandatory."),
            description: Yup.string()
                .required("The description is mandatory."),
            connectorClass: Yup.object().required('Must select a connector'),
        }),
        onSubmit: async (values, actions) => {
            addConnectorLicense(values, actions);
        },
    });


    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <>
                <Box sx={{ mb: 5 }}>
                    <Link
                        color="textPrimary"
                        component="a"
                        position={"relative"}
                        href="/dashboard/admin/data-sync-hub"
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
                    }}
                >
                    <h1>Add Connector License</h1>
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
                        <h5>Add Connector License</h5>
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
                                        <TextField {...formik.getFieldProps('name')} label="Connector name" fullWidth error={formik.touched.name && Boolean(formik.errors.name)} helperText={formik.touched.name && formik.errors.name} />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField {...formik.getFieldProps('dataSyncHubUrl')} label="License URL" fullWidth error={formik.touched.dataSyncHubUrl && Boolean(formik.errors.dataSyncHubUrl)} helperText={formik.touched.dataSyncHubUrl && formik.errors.dataSyncHubUrl} />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <FormControl fullWidth>
                                            <InputLabel id="connectorClass">Connector Class</InputLabel>
                                            <Select
                                                labelId="connectorClass"
                                                label="Connector Class"
                                                onChange={(event) => {
                                                    formik.setFieldValue("connectorClass", event.target.value);
                                                }}
                                                value={formik.values.connectorClass}
                                                renderValue={(selected) => {
                                                    if (!selected || !selected.connectorClass) {
                                                        return <em>Select a connector</em>;
                                                    }
                                                    const connector = connectorMapping[selected.connectorClass];

                                                    return (
                                                        <Box
                                                            sx={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: 1,
                                                            }}
                                                        >
                                                            <img
                                                                src={connector.logo}
                                                                alt={connector.name}
                                                                style={{ width: 24, height: 24 }}
                                                            />
                                                            <Typography color="#5195c8" variant="subtitle2">
                                                                {connector.name}
                                                            </Typography>
                                                        </Box>
                                                    );
                                                }}
                                                error={formik.touched.connectorClass && Boolean(formik.errors.connectorClass)}
                                                {...formik.getFieldProps("connectorClass")}
                                            >
                                                {
                                                    connectorClasses.map((connector) => (
                                                        <MenuItem
                                                            key={connector.id}
                                                            value={{
                                                                id: connector.id,
                                                                connectorClass: connector.connectorClass,
                                                                name: connector.name,
                                                            }}
                                                        >
                                                            <Box
                                                                sx={{
                                                                    display: "flex",
                                                                    alignItems: "center",
                                                                    gap: 1,
                                                                }}
                                                            >
                                                                <img
                                                                    src={connectorMapping[connector.connectorClass].logo}
                                                                    alt={connectorMapping[connector.connectorClass].name}
                                                                    style={{ width: 24, height: 24 }}
                                                                />
                                                                <Typography color="#5195c8" variant="subtitle2">
                                                                    {connectorMapping[connector.connectorClass].name}
                                                                </Typography>
                                                            </Box>
                                                        </MenuItem>
                                                    ))
                                                }
                                            </Select>
                                            {formik.touched.connectorClass && formik.errors.connectorClass && (
                                                <FormHelperText error>{formik.errors.connectorClass}</FormHelperText>
                                            )}
                                        </FormControl>
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <DatePicker
                                            label="Expiration Date"
                                            value={dateValue}
                                            onChange={(date) => {
                                                setDateValue(date);
                                                const formattedDate = dayjs(date).format("YYYY-MM-DDTHH:mm:ss[Z]");
                                                formik.setFieldValue("expirationDate", formattedDate);
                                            }}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    fullWidth
                                                    error={formik.touched.expirationDate && Boolean(formik.errors.expirationDate)}
                                                    helperText={formik.touched.expirationDate && formik.errors.expirationDate}
                                                />
                                            )}
                                        />
                                    </Grid>


                                    <Grid item xs={12}>
                                        <TextField
                                            {...formik.getFieldProps("description")}
                                            label="Description"
                                            fullWidth
                                            multiline
                                            rows={4}
                                            error={formik.touched.description && Boolean(formik.errors.description)}
                                            helperText={formik.touched.description && formik.errors.description}
                                        />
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
                            <Modal
                                open={open}
                                onClose={(event, reason) => {
                                    if (reason === "backdropClick") {
                                        return;
                                    }
                                    handleClose();
                                }}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                <Box
                                    sx={{
                                        backgroundColor: "white",
                                        borderRadius: 2,
                                        padding: 3,
                                        width: '90%',
                                        maxWidth: 800,
                                        position: 'relative'
                                    }}
                                >
                                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: 'black' }}>
                                        Save license
                                    </Typography>

                                    <Typography variant="body2" sx={{ color: 'black', mb: 3 }}>
                                        Save this license in a secure place. You won't be able to see it again.
                                    </Typography>

                                    <Card
                                        component={"div"}
                                        sx={{
                                            backgroundColor: "#27273D",
                                            color: "#377CBA",
                                            width: '100%',
                                            padding: 2,
                                            mb: 3
                                        }}
                                    >
                                        <CardContent sx={{ my: -1 }}>
                                            <Grid
                                                container
                                                justifyContent="space-between"
                                                alignItems="flex-start"
                                                spacing={2}
                                                component="main"
                                            >
                                                <Grid item xs={11}>
                                                    <Typography
                                                        sx={{
                                                            fontWeight: "bold",
                                                            wordBreak: "break-all",
                                                            fontSize: '0.9rem',
                                                            lineHeight: 1.5
                                                        }}
                                                    >
                                                        <FontAwesomeIcon
                                                            color="#5195c8"
                                                            icon={faLink}
                                                            fontSize="medium"
                                                            style={{ marginRight: '8px' }}
                                                        />
                                                        {licenseResponse}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={1} sx={{ textAlign: 'right' }}>
                                                    <CopyToClipboard text={licenseResponse}>
                                                        <IconButton
                                                            sx={{
                                                                color: "#5195c8",
                                                            }}
                                                            onClick={() => {
                                                                toast.success(t("Text copied"));
                                                            }}
                                                        >
                                                            <FontAwesomeIcon
                                                                icon={faCopy}
                                                                fontSize="large"
                                                            />
                                                        </IconButton>
                                                    </CopyToClipboard>
                                                </Grid>
                                            </Grid>
                                        </CardContent>
                                    </Card>

                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                        <Button
                                            variant="outlined"
                                            onClick={() => {
                                                handleClose(); // Cierra el modal
                                                router.push(`/dashboard/admin/data-sync-hub/hub?id=${dataSyncHubId}`); // Redirige a la URL deseada
                                            }}
                                        >
                                            Close
                                        </Button>
                                        <Button
                                            variant="contained"
                                            onClick={() => {
                                                descargarArchivoTXT(licenseResponse, "connector-license");
                                            }}
                                        >
                                            Download
                                        </Button>
                                    </Box>
                                </Box>
                            </Modal>
                        </FormikProvider>
                    </Box>
                </Box>
            </>
        </LocalizationProvider>
    );
};