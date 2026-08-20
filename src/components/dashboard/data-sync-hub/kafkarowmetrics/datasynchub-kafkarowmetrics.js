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
    Link,
    Button
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { useState, useCallback, useEffect } from "react";
import { useMounted } from "../../../../hooks/use-mounted";
import toast from "react-hot-toast";
import axios from "axios";
import { useRouter } from "next/router";
import { useSettings } from "../../../../hooks/use-settings";
import { handleLogout } from "../../../../functions/logout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import AddIcon from '@mui/icons-material/Add';
import { DateRange } from "../../id/date-range/date-range-metrics";
import { AddFiles } from "../add-files/add-files-component";
import { connectorMapping } from "../../../../utils/connectorMapping";
import dayjs from "dayjs";
import { Download } from "@mui/icons-material";

export const KafkaRowMetrics = () => {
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
    const connectorClass = query.connectorClass;
    const connectorId = query.idConnector;
    const [KafkaRowMetrics, setKafkaRowMetrics] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dataSyncHubInfo, setDataSyncHubInfo] = useState({});
    const [connectorLicense, setConnectorLicense] = useState({});
    const today = dayjs();
    const todayLastMonth = dayjs().subtract(1, 'month').date(dayjs().date());

    const userRole = sessionStorage.getItem('role');

    const [initDate, setInitDate] = useState(today.format('YYYY-MM-DD'));
    const [endDate, setEndDate] = useState(todayLastMonth.format('YYYY-MM-DD'));

    const handleInitDateChange = (date) => {
        setInitDate(date || '');
    };

    const handleEndDateChange = (date) => {
        setEndDate(date || '');
    };

    const adminOrUserUrl = userRole == 'ROLE_ADMIN' ? '/admin' : ''

    const getDataSyncHubById = useCallback(
        async (dataSyncHubId) => {
            axios
                .get(
                    `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}${process.env.NEXT_PUBLIC_DSH_LICENSE_PATH_API}/${dataSyncHubId}`
                    , config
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
                    } else {
                        toast.error(t("An error occurred: ") + error);
                    }
                });
        },
        [isMounted]
    );

    const getConnectorLicense = useCallback(
        async (dataSyncHubId) => {
            try {
                const response = await axios.get(
                    `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}${process.env.NEXT_PUBLIC_CONNECTOR_LICENSE_PATH_API}/connector/${dataSyncHubId}`,
                    {
                        headers: { Authorization: `Bearer ${localStorage.getItem("token_oc")}` }
                    }
                );
                setConnectorLicense(response.data);
            } catch (error) {
                if (error.response?.status === 401) {
                    toast(t("Token has expired. Please log in again"), {
                        icon: "⌛",
                        duration: 10000,
                    });
                } else {
                    toast.error(t("An error occurred: ") + error);
                }
            }
        },
        [isMounted]
    );

    const getMetricsByConnectorClassAndDate = useCallback(
        async (dataSyncHubId, connectorClass, initDate, endDate) => {
            try {
                const response = await axios.get(
                    `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}${process.env.NEXT_PUBLIC_KRM_PATH_API}/getConnectorMetrics`,
                    {
                        params: {
                            dataSyncHubId,
                            connectorClass,
                            startDate: initDate,
                            endDate: endDate
                        },
                        headers: { Authorization: `Bearer ${localStorage.getItem("token_oc")}` }
                    }
                );
                setKafkaRowMetrics(response.data);
            } catch (error) {
                if (error.response?.status === 401) {
                    toast(t("Token has expired. Please log in again"), {
                        icon: "⌛",
                        duration: 10000,
                    });
                } else {
                    toast.error(t("An error occurred: ") + error);
                }
            }
        },
        [isMounted]
    );


    useEffect(() => {

        getDataSyncHubById(dataSyncHubId);

        const fetchMetrics = () => {
            getMetricsByConnectorClassAndDate(dataSyncHubId, connectorClass, initDate, endDate);
            getConnectorLicense(connectorId);
            getDataSyncHubById(dataSyncHubId);
        };

        fetchMetrics();

        const interval = setInterval(fetchMetrics, 15000);

        return () => clearInterval(interval);
    }, [getMetricsByConnectorClassAndDate, initDate, endDate]);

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

    const formattedData = KafkaRowMetrics.map(item => ({
        reportDate: new Date(item.reportDate).toISOString(), // Guardamos la fecha como ISO string
        estimateUniqueRow: item.estimateUniqueRow
    }));

    return (
        <div>
            <Grid container style={{ marginBottom: '16px' }}>
                <Link
                    color="textPrimary"
                    component="a"
                    position="relative"
                    href={`/dashboard${adminOrUserUrl}/data-sync-hub/hub?id=${dataSyncHubId}`}
                    sx={{
                        alignItems: 'center',
                        display: 'flex',
                    }}
                >
                    <FontAwesomeIcon
                        icon={faArrowLeft}
                        fontSize="small"
                        position="relative"
                        sx={{ mr: 1 }}
                    />
                    <div style={{ display: 'flex', alignItems: 'baseline' }}>
                        <Typography variant="subtitle2">&nbsp;</Typography>
                        <Typography variant="subtitle2">Back</Typography>
                    </div>
                </Link>
            </Grid>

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
                    <Grid container style={{ marginBottom: '16px' }}>
                        <div >
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: 7
                                }}>
                                <h1 style={{
                                    fontWeight: '600',
                                    marginTop: '25px',
                                    marginBottom: '25px'
                                }}>
                                    {connectorLicense.name}
                                </h1>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                    }}
                                >
                                    <img
                                        src={connectorMapping[connectorClass].logo}
                                        alt={connectorMapping[connectorClass].name}
                                        style={{ width: 24, height: 24 }}
                                    />
                                    <Typography
                                        color="#5195c8"
                                        variant="subtitle2"
                                    >
                                        {connectorMapping[connectorClass].name}
                                    </Typography>
                                </Box>
                            </Box>
                        </div>
                    </Grid>


                    <hr></hr>

                </Box>

                {userRole !== 'ROLE_ADMIN' ?
                    (<></>)
                    :
                    (

                        <Box sx={{ display: 'flex', gap: 2 }}> {/* Add this wrapper Box for the buttons */}
                            <Button
                                variant="contained"
                                size="large"
                                startIcon={<Download />}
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

            <hr></hr>

            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <Card
                        style={{
                            backgroundColor: values.theme === 'dark' ? '#111827' : 'white',
                            padding: '16px',
                            borderRadius: '8px',
                            boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.1)',
                        }}
                    >
                        <Grid container justifyContent="space-between" alignItems="center" style={{ marginBottom: '16px' }}>
                            <Typography variant="h6" style={{ fontWeight: 'bold', marginLeft: '8px' }}>
                                Kafka Row Metrics
                            </Typography>
                            <DateRange initDateChange={handleInitDateChange} endDateChange={handleEndDateChange} />
                        </Grid>

                        <div>
                            {loading ? (
                                <Typography variant="h6" align="center">
                                    Loading...
                                </Typography>
                            ) : (
                                <ResponsiveContainer width="100%" height={400}>
                                    <LineChart
                                        width={500}
                                        height={300}
                                        data={formattedData}
                                        margin={{
                                            top: 5,
                                            right: 30,
                                            left: 20,
                                            bottom: 5,
                                        }}
                                    >
                                        <CartesianGrid stroke="#e0e0e0" strokeDasharray="5 5" />

                                        {/* Eje X - Fechas */}
                                        <XAxis
                                            dataKey="reportDate"
                                            name="Report Date"
                                            tick={{ fontSize: 12 }}
                                            label={{
                                                value: 'Report Date',
                                                position: 'insideBottom',
                                                offset: -5,
                                                style: { fontSize: 14, fontWeight: 'bold' },
                                            }}
                                            tickFormatter={(dateStr) => {
                                                const date = new Date(dateStr);
                                                return date.toLocaleDateString('es-ES', {
                                                    year: 'numeric',
                                                    month: '2-digit',
                                                    day: '2-digit'
                                                });
                                            }}
                                        />

                                        {/* Eje Y - Números */}
                                        <YAxis
                                            dataKey="estimateUniqueRow"
                                            name="Rows"
                                            tick={{ fontSize: 12 }} // Ajustamos el tamaño de los números
                                            label={{
                                                value: 'Rows',
                                                angle: -90, // Rotamos el texto
                                                position: 'insideLeft',
                                                style: { fontSize: 14, fontWeight: 'bold' },
                                            }}
                                        />

                                        {/* Tooltip */}
                                        <Tooltip
                                            cursor={{ strokeDasharray: '3 3' }}
                                            content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    const date = new Date(payload[0].value);
                                                    const formattedDate = date.toLocaleDateString('es-ES', {
                                                        day: '2-digit',
                                                        month: '2-digit',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                        hour12: false
                                                    });
                                                    const rows = payload[1]?.value.toFixed(2) || payload[0].payload.estimateUniqueRow.toFixed(2);

                                                    return (
                                                        <div style={{
                                                            backgroundColor: 'white',
                                                            padding: '10px',
                                                            border: '1px solid #ccc',
                                                            borderRadius: '4px'
                                                        }}>
                                                            <p><strong>Date:</strong> {formattedDate}</p>
                                                            <p><strong>Rows:</strong> {rows}</p>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }}
                                        />
                                        <Line type="monotone" dataKey="reportDate" stroke="#8884d8" activeDot={{ r: 8 }} />
                                        <Line type="monotone" dataKey="estimateUniqueRow" stroke="#82ca9d" />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </Card>
                </Grid>
            </Grid>
        </div>
    );
};

