/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React, { useEffect, useState } from "react";
import { TextField, Button, Box, Select, MenuItem, InputLabel, FormControl, Snackbar, Alert, Grid, FormHelperText, Typography, Link, Checkbox, FormControlLabel, FormGroup, Switch, IconButton, Chip, Modal, CardContent, Card } from '@mui/material';
import { useSettings } from "../../../../hooks/use-settings";
import { useFormik, Field, FormikProvider } from 'formik';
import * as Yup from "yup";
import toast from 'react-hot-toast';
import NextLink from 'next/link';
import axios from "axios";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCheck, faCopy, faLink, faPaperPlane } from "@fortawesome/free-solid-svg-icons";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import CopyToClipboard from "react-copy-to-clipboard";
import Swal from "sweetalert2";
import { descargarArchivoTXT } from "../../new-workspace/step-labels/DownloadFiles";
import { useRouter } from "next/router";


export const AddDSHLicense = () => {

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
    const [emailInput, setEmailInput] = useState("");
    const [licenseResponse, setLicenseResponse] = useState("");
    const [nameFile, setNameFile] = useState("data-sync-hub-license");
    const router = useRouter();

    useEffect(() => {
        setValues(getValues(settings));
    }, [settings]);

    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const addCustomerApi = async (values, actions) => {
        axios.post(
            `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}/datasync-licenses`,
            {
                "licenseUrl": values.licenseUrl,
                "onlineMode": values.onlineMode,
                "expirationDate": values.expirationDate,
                "description": values.description,
                "name": values.name,
                "userNames": values.userNames
            },
            config
        ).then((response) => {
            setNameFile(`${response.data.name}-license`);
            actions.resetForm("");
            setLicenseResponse(response.data);
            handleOpen();
        }).catch((error) => {
            let showError = error.response.status == 400 ? "email already taken" : error;
            console.log(error.response.status);
            toast.error(t('An error occurred: ') + showError)
        })
    };

    const formik = useFormik({
        initialValues: {
            "licenseUrl": "",
            "onlineMode": false,
            "expirationDate": "",
            "description": "",
            "name": "",
            "userNames": []
        },
        validationSchema: Yup.object().shape({
            licenseUrl: Yup.string().required('Required'),
            onlineMode: Yup.boolean().required('Required'),
            expirationDate: Yup.string().required('Required'),
            description: Yup.string().required('Required'),
            name: Yup.string().required('Required'),
            userNames: Yup.array()
                .of(Yup.string().email("Invalid email format"))
                .required("Required"),
        }),
        onSubmit: async (values, actions) => {
            addCustomerApi(values, actions)
        },
    });

    const handleAddEmail = () => {
        const email = emailInput.trim();

        if (email && /\S+@\S+\.\S+/.test(email)) {
            if (!formik.values.userNames.includes(email)) {
                formik.setFieldValue("userNames", [...formik.values.userNames, email]);
            }
        }
        setEmailInput("");
    };

    const handleRemoveEmail = (email) => {
        const updatedEmails = formik.values.userNames.filter((item) => item !== email);
        formik.setFieldValue("userNames", updatedEmails);
    };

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
                    <h1>Add Data Sync Hub</h1>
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
                        <h5>Add Data Sync Hub</h5>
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
                                        <TextField {...formik.getFieldProps('name')} label="Data Sync Hub Name" fullWidth error={formik.touched.name && Boolean(formik.errors.name)} helperText={formik.touched.name && formik.errors.name} />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <FormGroup>
                                            <FormControlLabel
                                                control={
                                                    <Switch
                                                        checked={formik.values.onlineMode}
                                                        onChange={(e) => formik.setFieldValue("onlineMode", e.target.checked)}
                                                    />
                                                }
                                                label="Online mode"
                                            />
                                        </FormGroup>
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField {...formik.getFieldProps('licenseUrl')} label="License URL" fullWidth error={formik.touched.licenseUrl && Boolean(formik.errors.licenseUrl)} helperText={formik.touched.licenseUrl && formik.errors.licenseUrl} />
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
                                    <Grid item xs={12}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <TextField
                                                label="Add user email"
                                                value={emailInput}
                                                onChange={(e) => setEmailInput(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        e.preventDefault();
                                                        handleAddEmail();
                                                    }
                                                }}
                                                fullWidth
                                            />
                                            <IconButton onClick={handleAddEmail} color="primary">
                                                <FontAwesomeIcon icon={faCheck} />
                                            </IconButton>
                                        </Box>
                                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2 }}>
                                            {formik.values.userNames.map((email, index) => (
                                                <Chip
                                                    key={index}
                                                    label={email}
                                                    onDelete={() => handleRemoveEmail(email)}
                                                    color="primary"
                                                />
                                            ))}
                                        </Box>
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
                                                handleClose(); 
                                                router.push(`/dashboard/admin/data-sync-hub`); 
                                            }}
                                        >
                                            Close
                                        </Button>
                                        <Button
                                            variant="contained"
                                            onClick={() => {
                                                descargarArchivoTXT(licenseResponse, "data-sync-hub-license");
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