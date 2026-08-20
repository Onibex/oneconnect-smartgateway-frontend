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
    Button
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
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import DownloadIcon from '@mui/icons-material/Download';
import AddIcon from '@mui/icons-material/Add';
import { format } from "date-fns";
import { AddFiles } from "../add-files/add-files-component";

export const DataSyncHubSnapshotsDashboard = () => {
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
    const dataSyncName = query.name;
    const [snapshots, setSnapshots] = useState([]);
    const [loading, setLoading] = useState(false);

    const userRole = sessionStorage.getItem('role');

    const adminOrUserUrl = userRole == 'ROLE_ADMIN' ? '/admin' : ''

    const getSnapshotsByDataSyncHubId = useCallback(
        async () => {
            axios
                .get(
                    `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}${process.env.NEXT_PUBLIC_DSH_SNAPSHOTS_PATH_API}/allSnapshots/${dataSyncHubId}`,
                    config
                )
                .then(async (response) => {
                    setSnapshots(response.data);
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
            getSnapshotsByDataSyncHubId();
        };

        fetchMetrics();

        const interval = setInterval(fetchMetrics, 15000);

        return () => clearInterval(interval);

    }, [getSnapshotsByDataSyncHubId]);

    const [modalOpen, setModalOpen] = useState(false);
    const [currentUploadType, setCurrentUploadType] = useState("");

    const handleOpenModal = (uploadType) => {
        setCurrentUploadType(uploadType);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setCurrentUploadType("");
    };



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
                    href={`/dashboard${adminOrUserUrl}/data-sync-hub/hub?id=${dataSyncHubId}&name=${dataSyncName}`}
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
                        Snapshots
                    </h2>

                    {userRole !== 'ROLE_ADMIN' ?
                        (
                            <></>
                        )
                        :
                        (

                            <Box sx={{ display: 'flex', gap: 2 }}> {/* Add this wrapper Box for the buttons */}
                                <Button
                                    variant="contained"
                                    size="large"
                                    startIcon={<DownloadIcon />}
                                >
                                    Save latest records
                                </Button>
                                <Button
                                    variant="contained"
                                    size="large"
                                    startIcon={<AddIcon />}
                                    onClick={() => handleOpenModal("kafkarowmetric")}
                                >
                                    Add
                                </Button>
                            </Box>
                        )
                    }
                    <AddFiles
                        open={modalOpen}
                        onClose={handleCloseModal}
                        uploadType={currentUploadType}
                    />
                </Box>
                {loading ? (
                    <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                        <CircularProgress />
                    </Box>
                ) : snapshots.length === 0 ? (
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
                                                <TableCell align="left">{t("DATA SYNC HUB NAME")}</TableCell>
                                                <TableCell align="left">{t("ROWS PROCESSED")}</TableCell>
                                                <TableCell align="left">{t("STARTUP DATE")}</TableCell>
                                                <TableCell align="left">{t("SNAPSHOT DATE")}</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {snapshots.map((snapshot) => {
                                                const formattedSnapshotDate = format(new Date(snapshot.snapshotDate), "dd/MM/yyyy HH:mm");
                                                const formattedStartupDate = format(new Date(snapshot.startUpDate), "dd/MM/yyyy HH:mm");
                                                return (
                                                    <TableRow hover
                                                        height={"64px"}
                                                        key={snapshot.snapshotDate}>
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
                                                                    {snapshot.dataSyncHubName}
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
                                                                <Typography color="textSecondary"
                                                                    variant="subtitle2">
                                                                    {snapshot.rondedToLongRowsProcessed}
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
                                                                <Typography color="textSecondary"
                                                                    variant="subtitle2">
                                                                    {formattedStartupDate}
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
                                                                <Typography color="textSecondary"
                                                                    variant="subtitle2">
                                                                    {formattedSnapshotDate}
                                                                </Typography>
                                                            </Box>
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
        </div >
    );
};

