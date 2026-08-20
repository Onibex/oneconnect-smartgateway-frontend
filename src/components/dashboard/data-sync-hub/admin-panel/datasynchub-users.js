/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import * as React from "react";
import _, { get } from "lodash";
import {
    Typography,
    Card,
    Grid,
    Box,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Link,
    Tooltip,
    CircularProgress,
    TableContainer,
    Button,
    Modal,
    CardContent,
    TextField
} from "@mui/material";
import { useTranslation } from "react-i18next";
import NextLink from 'next/link';
import { useState, useCallback, useEffect } from "react";
import { useMounted } from "../../../../hooks/use-mounted";
import toast from "react-hot-toast";
import axios from "axios";
import { useRouter } from "next/router";
import { useSettings } from "../../../../hooks/use-settings";
import { handleLogout } from "../../../../functions/logout";
import { Scrollbar } from "../../../scrollbar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCheck, faEnvelope, faL } from "@fortawesome/free-solid-svg-icons";
import StorageIcon from '@mui/icons-material/Storage';
import { Add } from "@mui/icons-material";
import Swal from "sweetalert2";
import { Field, Form, Formik, FormikProvider, useFormik } from "formik";
import * as Yup from "yup";

export const DSHUsersDashboard = () => {
    const { t } = useTranslation();
    const isMounted = useMounted();

    const getValues = (settings) => ({
        theme: settings.theme,
    });
    const [theme, setTheme] = useState("");
    const { settings, saveSettings } = useSettings();
    const [values, setValues] = useState(getValues(settings));

    const config = {
        headers: { Authorization: `Bearer ${localStorage.getItem("token_oc")}` },
    };

    useEffect(() => {
        setValues(getValues(settings));
    }, [settings]);

    const router = useRouter();
    const query = router.query;
    const dataSyncHubId = query.id;
    const [dataSyncHubInfo, setDataSyncHubInfo] = useState([]);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const [usersPersonalDetails, setUsersPersonalDetails] = useState([]);

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleKeyPress = (event) => {
        if (event.key === "Enter") {
            handleEmailSubmit();
        }
    };

    const addUserName = useCallback(
        async (email) => {
            axios
                .post(
                    `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}/datasync-licenses/${dataSyncHubId}/${email}`,
                    config
                )
                .then(async (response) => {
                    toast.success(response.data);

                })
                .catch((error) => {
                    toast.error(t("An error occurred: ") + error);
                });
        },
        []
    );

    const getDataSyncHubById = useCallback(
        async () => {
            axios
                .get(
                    `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}/datasync-licenses/${dataSyncHubId}`,
                    config
                )
                .then(async (response) => {
                    setDataSyncHubInfo(response.data);
                })
                .catch((error) => {
                    if (error.response.status == 401) {
                        toast(t("Token has expired. Please log in again"), {
                            icon: "⌛",
                            duration: 10000,
                        });
                        handleLogout();
                        router.push("/");
                    } else {
                        toast.error(t("An error occurred: ") + error);
                    }
                });
        },
        [isMounted]
    );

    const buildPersonalDetails = useCallback(async () => {
        try {
            const dataSyncHubResponse = await axios.get(
                `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}/datasync-licenses/${dataSyncHubId}`,
                config
            );

            const dataSyncHubInfo = dataSyncHubResponse.data;

            if (!dataSyncHubInfo?.userNames || !Array.isArray(dataSyncHubInfo.userNames)) {
                toast.error("No se encontraron usuarios asociados.");
                return [];
            }

            const userNames = dataSyncHubInfo.userNames;

            const fetchPersonalDetails = async (userName) => {
                try {
                    const response = await axios.get(
                        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/personaldetails/${userName}`,
                        config
                    );
                    return response.data;
                } catch (error) {
                    if (error.response?.status === 401) {
                        toast(t("Token has expired. Please log in again"), {
                            icon: "⌛",
                            duration: 10000,
                        });
                        handleLogout();
                        router.push("/");
                    } else {
                        toast.error(t("An error occurred while fetching personal details: ") + error.message);
                    }
                    return null;
                }
            };

            const personalDetailsArray = await Promise.all(
                userNames.map(async (userName) => {
                    const personalDetails = await fetchPersonalDetails(userName);
                    if (personalDetails) {
                        return {
                            ...personalDetails,
                            userName,
                        };
                    }
                    return null;
                })
            );

            // Filtrar null values y verificar que todos los objetos sean válidos
            const validPersonalDetails = personalDetailsArray.filter(details => details !== null);

            // Ahora sí, actualizar el estado
            setUsersPersonalDetails(validPersonalDetails);
            

            return validPersonalDetails;
        } catch (error) {
            if (error.response?.status === 401) {
                toast(t("Token has expired. Please log in again"), {
                    icon: "⌛",
                    duration: 10000,
                });
                handleLogout();
                router.push("/");
            } else {
                toast.error(t("An error occurred while fetching data sync hub info: ") + error.message);
            }
            return [];
        }
    }, [dataSyncHubId, config, t, router, handleLogout]);




    const validationSchema = Yup.object().shape({
        email: Yup.string()
            .email("Enter a valid email")
            .required("Required"),
    });

    const onSubmit = (values, actions) => {
        addUserName(values.email);
    };

    useEffect(() => {

        const fetchMetrics = () => {
            getDataSyncHubById();
            buildPersonalDetails();
        };

        fetchMetrics();

        const interval = setInterval(fetchMetrics, 15000);

        return () => clearInterval(interval);
    }, [getDataSyncHubById]);



    const [stepperOrientation, setStepperOrientation] = useState(
        window.innerWidth
    );
    const [width, setWidth] = useState(window.innerWidth);

    useEffect(() => {
        const updateWindowDimensions = () => {
            const newWidth = window.innerWidth;
            setWidth(newWidth);
        };
        window.addEventListener("resize", updateWindowDimensions);
        {
            width < 808
                ? setStepperOrientation("vertical")
                : width > 808
                    ? setStepperOrientation("horizontal")
                    : "";
        }
        return () => window.removeEventListener("resize", updateWindowDimensions);
    }, [width]);

    const formik = useFormik({
        initialValues: {
            "userName": "",
        },
        validationSchema: Yup.object().shape({
            userName: Yup.string().email('Must be an email').required('Required'),
        }),
        onSubmit: async (values, actions) => {
            addUserName(values.userName, actions)
        },
    });

    return (
        <div>
            <Grid container style={{ marginBottom: '16px' }}>
                <Link
                    color="textPrimary"
                    component="a"
                    position={"relative"}
                    href={`/dashboard/admin/data-sync-hub/hub?id=${dataSyncHubId}`}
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
                        <Typography variant="subtitle2"> Back </Typography>
                    </div>
                </Link>
            </Grid>

            <Box sx={{ flexGrow: 1 }}>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        "& > :not(style)": { m: 1 },
                    }}
                >
                    <h2 style={{
                        fontWeight: '600',
                        marginTop: '25px',
                        marginBottom: '25px'
                    }}>
                        {dataSyncHubInfo.name}
                    </h2>

                    <Button variant="contained" size="large" startIcon={<Add />} onClick={handleOpen}>
                        Add user
                    </Button>
                </Box>
                {loading ? (
                    <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                        <CircularProgress />
                    </Box>
                ) : dataSyncHubInfo.length === 0 ? (
                    <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                        <Typography variant="body1">No data available.</Typography>
                    </Box>
                ) : (
                    <Grid item md={12} xs={12} mb={5}>
                        <Card>
                            <Scrollbar
                                sx={{
                                    height: "100%",
                                    "& .simplebar-content": {
                                        height: "100%",
                                    },
                                }}
                            >
                                <TableContainer
                                    style={{
                                        maxHeight: 300
                                    }}
                                >
                                    <Table>
                                        <TableHead>
                                            <TableRow height={'60px'}>
                                                <TableCell align="left">{t("FIRSTNAME")}</TableCell>
                                                <TableCell align="left">{t("LASTNAME")}</TableCell>
                                                <TableCell align="left">{t("EMAIL")}</TableCell>
                                                <TableCell align="left">{t("COMPANY")}</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {usersPersonalDetails.map((user) => (
                                                <TableRow key={user.userName}>
                                                    <TableCell align="left">{user.firstName}</TableCell>
                                                    <TableCell align="left">{user.lastName}</TableCell>
                                                    <TableCell align="left">{user.userName}</TableCell>
                                                    <TableCell align="left">{user.companyname}</TableCell>
                                                </TableRow>
                                            ))}
                                            {usersPersonalDetails.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={5} align="center">
                                                        {t("No users found")}
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Scrollbar>
                        </Card>
                    </Grid>
                )}
            </Box>

            <Modal
                open={open}
                onClose={handleClose}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <Card
                    sx={{
                        backgroundColor: "#27273D",
                        color: "#377CBA",
                        minWidth: 400,
                        padding: 2,
                    }}
                >
                    <CardContent>
                        <Formik
                            initialValues={{
                                email: "", // Valor inicial
                            }}
                            validationSchema={validationSchema} // Validación con Yup
                            onSubmit={onSubmit}
                        >
                            {({ errors, touched, handleChange, values }) => (
                                <Form>
                                    <Grid
                                        container
                                        direction="column"
                                        spacing={2}
                                        sx={{
                                            flexGrow: 1,
                                            borderBottom: 0,
                                            borderColor: "divider",
                                        }}
                                    >
                                        {/* Título */}
                                        <Grid item>
                                            <Typography
                                                noWrap
                                                sx={{
                                                    fontWeight: "bold",
                                                    marginBottom: 2,
                                                    color: "#FFF",
                                                }}
                                            >
                                                <FontAwesomeIcon icon={faEnvelope} fontSize="medium" /> Introduce tu email
                                            </Typography>
                                        </Grid>

                                        {/* Campo de texto para email */}
                                        <Grid item>
                                            <Field
                                                as={TextField}
                                                fullWidth
                                                name="email"
                                                variant="outlined"
                                                placeholder="Introduce tu email"
                                                value={values.email}
                                                onChange={handleChange} // Formik maneja los cambios automáticamente
                                                error={touched.email && Boolean(errors.email)}
                                                helperText={touched.email && errors.email}
                                                sx={{
                                                    color: "white",
                                                }}
                                                inputProps={{
                                                    style: { color: "white" },
                                                }}
                                            />
                                        </Grid>

                                        {/* Botón para enviar */}
                                        <Grid item>
                                            <Button
                                                fullWidth
                                                variant="contained"
                                                color="primary"
                                                type="submit"
                                                sx={{
                                                    backgroundColor: "#5195C8",
                                                    "&:hover": {
                                                        backgroundColor: "#41789c",
                                                    },
                                                }}
                                            >
                                                <FontAwesomeIcon icon={faCheck} fontSize="medium" />
                                                &nbsp; Enviar
                                            </Button>
                                        </Grid>
                                    </Grid>
                                </Form>
                            )}
                        </Formik>
                    </CardContent>
                </Card>
            </Modal>

        </div>
    );
};