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
import NextLink from 'next/link';
import {
    Typography,
    Grid,
    Box,
    CircularProgress,
    IconButton,
    Tooltip,
    Button,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { useState, useCallback, useEffect } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { gtm } from "../../../../lib/gtm";
import { useRouter } from "next/router";
import { useSettings } from "../../../../hooks/use-settings";
import { handleLogout } from "../../../../functions/logout";
import { DataGrid } from '@mui/x-data-grid';
import { ArrowForward } from "@mui/icons-material";
import { useMounted } from "../../../../hooks/use-mounted";
import { format } from "date-fns";
import AddIcon from "@mui/icons-material/Add";



export const DSHAdminDashboard = () => {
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
    var URL = query.workspaceId;
    var URLName = query.workspaceName;
    const [dataSyncHubs, setDataSyncHubs] = useState([]);
    const [loading, setLoading] = useState(false);

    const dataSyncHubGridColumns = [
        { field: 'name', headerName: 'Data Sync Hub Name', width: 380 },
        {
            field: 'totalRowsProcessed',
            headerName: 'Total Rows Processed',
            width: 380,
        },
        {
            field: 'onlineMode',
            headerName: 'Mode',
            width: 150,
            renderCell: (params) => {
                let mode = params.row.onlineMode;
                let modeClassName = mode ? 'online-mode-div' : 'offline-mode-div';
                let modeTitle = mode ? 'Online' : 'Offline';
        
                return (
                  <div className={modeClassName}>
                    <p>{modeTitle}</p>
                  </div>
                );
              }
        },
        {
            field: "expirationDate",
            headerName: "Expiration Date",
            width: 350,
            valueGetter: (params) => {
                try {
                    return format(new Date(params.row.expirationDate), "dd/MM/yyyy HH:mm");
                } catch (e) {
                    console.error("Invalid date format:", params.value, e);
                    return "Invalid Date";
                }
            },
        },
        {
            field: "actions",
            headerName: "ACTIONS",
            width: "180",
            headerAlign: "center",
            align: "center",
            type: "actions",
            renderCell: (params) => {
                return (
                    <Tooltip title="Click to see user details">
                        <NextLink href={`/dashboard/admin/data-sync-hub/hub?id=${params.id}`} passHref>
                            <IconButton>
                                <ArrowForward />
                            </IconButton>
                        </NextLink>
                    </Tooltip>

                );
            },
        },
    ];

    const getAllDataSyncHubs = useCallback(
        async () => {
            axios
                .get(
                    `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}/datasync-licenses`,
                    config
                )
                .then(async (response) => {
                    setDataSyncHubs(response.data);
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
            getAllDataSyncHubs();
        };

        fetchMetrics();

        const interval = setInterval(fetchMetrics, 15000);

        return () => clearInterval(interval);
    }, [getAllDataSyncHubs]);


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
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    "& > :not(style)": { m: 1 },
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 2
                    }}>
                    <h2 style={{
                        fontWeight: '600',
                        marginTop: '25px',
                        marginBottom: '25px',
                        marginLeft: '45px'
                    }}>
                        {"All Data Sync Hubs"}
                    </h2>
                </Box>

                <NextLink href="/dashboard/admin/data-sync-hub/add" passHref>
                    <Button
                        variant="contained"
                        size="large"
                        startIcon={<AddIcon />}
                        sx={{
                            marginRight: '45px'
                        }}
                    >
                        Add
                    </Button>
                </NextLink>
            </Box>

            <Box sx={{ flexGrow: 1 }}>
                {loading ? (
                    <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                        <CircularProgress />
                    </Box>
                ) : dataSyncHubs.length === 0 ? (
                    <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                        <Typography variant="body1">No data available.</Typography>
                    </Box>
                ) : (
                    <>
                        <Box
                            sx={{
                                height: 600,
                                width: "95%",
                                margin: "auto",
                                boxShadow: 3,
                                border: 1,
                                borderColor: "divider",
                                borderRadius: 2,
                            }}
                        >
                            <DataGrid
                                rows={dataSyncHubs}
                                columns={dataSyncHubGridColumns}
                                initialState={{
                                    pagination: {
                                        paginationModel: {
                                            pageSize: 9,
                                        },
                                    },
                                }}
                                pageSizeOptions={[5]}

                                disableRowSelectionOnClick
                                sx={{
                                    "& .MuiDataGrid-cell": {
                                        borderBottom: `1px solid ${values.theme === "dark" ? "#181c24" : "rgba(224, 224, 224, 1)"
                                            }`,
                                    },
                                    "& .MuiDataGrid-columnHeaders": {
                                        backgroundColor: `${values.theme === "dark" ? "#181c24" : "#f5f5f5"
                                            }`,
                                        textTransform: "uppercase",
                                        fontWeight: "bold",
                                    },
                                    "& .MuiDataGrid-row:hover": {
                                        backgroundColor: `${values.theme === "dark" ? "#111827" : "#e0f7fa"
                                            }`,
                                    },
                                }}
                            />
                        </Box>
                    </>
                )}
            </Box>
        </div>
    );
};