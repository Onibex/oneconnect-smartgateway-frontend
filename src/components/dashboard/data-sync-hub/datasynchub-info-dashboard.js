/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import * as React from "react";
import _ from "lodash";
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
    IconButton
} from "@mui/material";
import { useTranslation } from "react-i18next";
import NextLink from 'next/link';
import { useState, useCallback, useEffect } from "react";
import { useMounted } from "../../../hooks/use-mounted";
import toast from "react-hot-toast";
import axios from "axios";
import { useRouter } from "next/router";
import { useSettings } from "../../../hooks/use-settings";
import { handleLogout } from "../../../functions/logout";
import { Scrollbar } from "../../scrollbar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import StorageIcon from '@mui/icons-material/Storage';
import { format } from "date-fns";
import { connectorMapping } from "../../../utils/connectorMapping";
import { Add, ArrowForward, Group } from "@mui/icons-material";

export const DataSyncHubInfoDashboard = () => {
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
    const [connectors, setConnectors] = useState([]);
    const [dataSyncHubInfo, setDataSyncHubInfo] = useState([]);
    const [loading, setLoading] = useState(false);
    const userRole = sessionStorage.getItem('role');

    const adminOrUserUrl = userRole == 'ROLE_ADMIN' ? '/admin' : ''

    const getConnectorsByDataSyncHubId = useCallback(
        async () => {
            axios
                .get(
                    `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}${process.env.NEXT_PUBLIC_CONNECTOR_LICENSE_PATH_API}/datasync/${dataSyncHubId}`,
                    config
                )
                .then(async (response) => {
                    setConnectors(response.data);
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

    useEffect(() => {

        const fetchMetrics = () => {
            getConnectorsByDataSyncHubId(dataSyncHubId);
            getDataSyncHubById(dataSyncHubId);            
        };

        fetchMetrics();

        const interval = setInterval(fetchMetrics, 15000);

        return () => clearInterval(interval);
    }, [getConnectorsByDataSyncHubId, getDataSyncHubById]);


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

    return (
        <div>
            <Grid container style={{ marginBottom: '16px' }}>
                <Link
                    color="textPrimary"
                    component="a"
                    position={"relative"}
                    href={`/dashboard${adminOrUserUrl}/data-sync-hub`}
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

            <Grid container style={{ marginBottom: '16px' }} justifyContent="space-between" alignItems="center">
                <div>
                    <Typography
                        variant="h3"
                        sx={{
                            fontWeight: '600',
                            marginTop: '10px',
                            marginBottom: '10px',
                        }}
                    >
                        {`${dataSyncHubInfo.name}`}
                    </Typography>
                    <Typography variant="body1">
                        {`${dataSyncHubInfo.description}`}
                    </Typography>
                </div>
                {userRole == 'ROLE_ADMIN' ? (
                    <NextLink
                        href={{
                            pathname: `/dashboard${adminOrUserUrl}/data-sync-hub/users`,
                            query: { id: dataSyncHubId },
                        }}
                        passHref
                    >
                        <Button
                            variant="contained"
                            size="large"
                            startIcon={<Group />}
                        >
                            Users
                        </Button>
                    </NextLink>
                ) :
                    <></>
                }
            </Grid>

            <hr />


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
                        {'Connectors '}
                    </h2>
                    <Box
                        display="flex"
                        flexDirection="row"
                        justifyContent="space-between"
                        alignItems="center"
                        gap={1}
                    >

                        {userRole == 'ROLE_ADMIN' ? (
                            <NextLink
                                href={{
                                    pathname: `/dashboard${adminOrUserUrl}/data-sync-hub/add-connector`,
                                    query: { id: dataSyncHubId }
                                }}
                                passHref
                                color={'neutral.500'}
                            >
                                <Button variant="contained" size="large" startIcon={<Add />}>
                                    Add connector license
                                </Button>
                            </NextLink>
                        ) :
                            <></>
                        }
                        <NextLink
                            href={{
                                pathname: `/dashboard${adminOrUserUrl}/data-sync-hub/snapshots`,
                                query: { id: dataSyncHubId }
                            }}
                            passHref
                            color={'neutral.500'}
                        >
                            <Button variant="contained" size="large" startIcon={<StorageIcon />}>
                                Go to Data Sync Hub snapshots
                            </Button>
                        </NextLink>
                    </Box>
                </Box>
                {loading ? (
                    <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                        <CircularProgress />
                    </Box>
                ) : connectors.length === 0 ? (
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
                                                <TableCell align="left">{t("CONNECTOR NAME")}</TableCell>
                                                <TableCell align="left">{t("DESCRIPTION")}</TableCell>
                                                <TableCell align="left">{t("CONNECTOR TYPE")}</TableCell>
                                                <TableCell align="left">{t("EXPIRATION DATE")}</TableCell>
                                                <TableCell align="left">{t("GO TO DETAILS")}</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {connectors.map((connector) => {

                                                const formattedDate = format(new Date(connector.expirationDate), "dd/MM/yyyy HH:mm");

                                                return (
                                                    <TableRow hover
                                                        height={"64px"}
                                                        key={connector.description}>
                                                        <TableCell>
                                                            <Box
                                                                sx={{
                                                                    alignItems: "center",
                                                                    display: "flex",
                                                                }}
                                                            >
                                                                <Typography
                                                                    variant="subtitle2"
                                                                    noWrap>
                                                                    {connector.name}
                                                                </Typography>
                                                            </Box>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Box
                                                                sx={{
                                                                    alignItems: "center",
                                                                    display: "flex",
                                                                }}
                                                            >
                                                                <Typography
                                                                    variant="subtitle2"
                                                                    noWrap>
                                                                    {connector.description}
                                                                </Typography>
                                                            </Box>
                                                        </TableCell>

                                                        <TableCell>
                                                            <Box
                                                                sx={{
                                                                    display: "flex",
                                                                    alignItems: "center", // Alinea el ícono y el texto en el centro verticalmente
                                                                    gap: 1, // Espaciado entre el ícono y el texto
                                                                }}
                                                            >
                                                                {/* Lógica para obtener el mapeo */}
                                                                {connectorMapping[connector.connectorClass] ? (
                                                                    <>
                                                                        <img
                                                                            src={connectorMapping[connector.connectorClass].logo}
                                                                            alt={connectorMapping[connector.connectorClass].name}
                                                                            style={{ width: 24, height: 24 }} // Controla el tamaño del logo
                                                                        />
                                                                        <Typography
                                                                            color="#5195c8"
                                                                            variant="subtitle2"
                                                                        >
                                                                            {connector.connectorClassName.charAt(0).toUpperCase() + connector.connectorClassName.slice(1)}
                                                                        </Typography>
                                                                    </>
                                                                ) : (
                                                                    <Typography
                                                                        color="textSecondary"
                                                                        variant="subtitle2"
                                                                    >
                                                                        Unknown
                                                                    </Typography>
                                                                )}
                                                            </Box>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Box
                                                                sx={{
                                                                    alignItems: "center",
                                                                    display: "flex",
                                                                }}
                                                            >
                                                                <Typography color="textSecondary"
                                                                    variant="subtitle2">
                                                                    {formattedDate}
                                                                </Typography>
                                                            </Box>
                                                        </TableCell>
                                                        <TableCell>
                                                            <NextLink
                                                                href={{
                                                                    pathname: `/dashboard${adminOrUserUrl}/data-sync-hub/krm`,
                                                                    query: { id: connector.dataSyncHubId, connectorClass: connector.connectorClass, idConnector: connector.id }

                                                                }}
                                                                passHref
                                                            >
                                                                <IconButton>
                                                                    <ArrowForward />
                                                                </IconButton>
                                                            </NextLink>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Scrollbar>
                        </Card>
                    </Grid>
                )}
            </Box>
        </div>
    );
};

