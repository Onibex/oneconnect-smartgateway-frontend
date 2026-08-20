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
    CircularProgress,
    TableContainer,
    Button,
    List,
    Paper,
    Modal,
    ListItem,
    ListItemText,
    Divider,
    IconButton,
    Tooltip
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
import AddIcon from '@mui/icons-material/Add';
import { DateRange } from "../../id/date-range/date-range-metrics";
import { Delete, InsertDriveFile } from "@mui/icons-material";

export const AddFiles = ({ open, onClose, uploadType }) => {
    const { t } = useTranslation();
    const isMounted = useMounted();

    const getValues = (settings) => ({
        theme: settings.theme,
    });
    const [theme, setTheme] = useState("");
    const { settings, saveSettings } = useSettings();
    const [values, setValues] = useState(getValues(settings));

    const config = {
        headers: {},
    };

    useEffect(() => {
        setValues(getValues(settings));
    }, [settings]);

    const router = useRouter();

    const [selectedFiles, setSelectedFiles] = useState([]);

    const userRole = localStorage.getItem('email');

    const handleFileChange = (event) => {
        const files = event.target.files;
        setSelectedFiles([
            ...selectedFiles,
            ...files
        ]);
    };

    const handleRemoveFile = (indexToRemove) => {
        setSelectedFiles((prevFiles) =>
            prevFiles.filter((_, index) => index !== indexToRemove)
        );
    };

    const uploadFiles = useCallback(async () => {
        if (selectedFiles.length === 0) {
            toast.error("Please, select at least one JSON file.");
            return;
        }

        try {
            const formData = new FormData();
            selectedFiles.forEach((file) => {
                formData.append("files", file);
            });

            const response = await axios.post(
                `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}/${uploadType}/upload`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                        "Authorization": `Bearer ${localStorage.getItem("token_oc")}`
                    },
                },

            );

            toast.success("Files uploaded succesfully.");
            setSelectedFiles([]);
            onClose();
        } catch (error) {
            console.error(error);
            if (error.response?.status === 401) {
                toast.error("Token has expired. Please log in again.");
                router.push("/");
            } else {
                toast.error("An error ocurred: " + error.message);
            }
        }
    }, [selectedFiles]);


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
        <Modal open={open} onClose={() => {
            onClose();
            setSelectedFiles([]);
        }}>
            <Box
                sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    bgcolor: "background.paper",
                    boxShadow: 24,
                    p: 4,
                    borderRadius: 2,
                    width: "80%", // Mucho más grande en proporción a la pantalla
                    maxWidth: "1000px",
                    maxHeight: "80vh",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                <Typography variant="h5" sx={{ mb: 3, textAlign: "center" }}>
                    Attach Files
                </Typography>

                <Paper
                    sx={{
                        border: "2px dashed #4285F4",
                        backgroundColor: (theme) =>
                            theme.palette.mode === 'dark' ? '#111827' : 'white',
                        textAlign: "center",
                        padding: "24px",
                        cursor: "pointer",
                        mb: 3,
                    }}
                    onClick={() => document.getElementById("file-input").click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                        e.preventDefault();
                        setSelectedFiles([...selectedFiles, ...Array.from(e.dataTransfer.files)]);
                    }}
                >
                    <Typography variant="body1">Click or drag files to upload</Typography>
                    <input
                        id="file-input"
                        type="file"
                        accept=".json"
                        multiple
                        style={{ display: "none" }}
                        onChange={handleFileChange}
                    />
                </Paper>

                {/* Sección de archivos con nuevo diseño */}
                <Typography variant="subtitle1" sx={{ mb: 2 }}>
                    Selected Files:
                </Typography>

                <Box
                    sx={{
                        backgroundColor: (theme) =>
                            theme.palette.mode === 'dark' ? '#1E293B' : '#F3F4F6',
                        borderRadius: "5px",
                        p: 2,
                        mb: 3,
                        flexGrow: 1,
                        overflow: "auto", // Para permitir scroll cuando hay muchos archivos
                        minHeight: "200px",
                    }}
                >
                    {selectedFiles.length > 0 ? (
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                                gap: 2,
                            }}
                        >
                            {selectedFiles.map((file, index) => {
                                return (

                                    <Paper
                                        key={file.name} 
                                        sx={{
                                            p: 1,
                                            display: "flex",
                                            alignItems: "center",
                                            borderRadius: "5px",
                                            backgroundColor: (theme) =>
                                                theme.palette.mode === 'dark' ? '#111827' : 'white',
                                        }}
                                    >
                                        <InsertDriveFile sx={{ mr: 1, color: "#4285F4" }} />
                                        <Tooltip title={file.name}>
                                        <Typography
                                            sx={{
                                                flex: 1,
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >

                                            {file.name}
                                        </Typography>
                                        </Tooltip>
                                        
                                        <IconButton
                                            size="small"
                                            onClick={() => handleRemoveFile(index)
                                            }
                                            sx={{ ml: 1 }}
                                        >
                                            <Delete fontSize="small" />
                                        </IconButton>
                                    </Paper>

                                )

                            }
                            )}
                        </Box>
                    ) : (
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                height: "100%",
                                minHeight: "100px",
                            }}
                        >
                            <Typography variant="body2" sx={{ color: "gray" }}>
                                No files have been added yet.
                            </Typography>
                        </Box>
                    )}
                </Box>

                <Box sx={{ display: "flex", justifyContent: "space-between", mt: "auto" }}>
                    <Button
                        variant="outlined"
                        color="secondary"
                        onClick={() => {
                            onClose();
                            setSelectedFiles([]);
                        }}
                        size="large"
                    >
                        Close
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={uploadFiles}
                        size="large"
                        disabled={selectedFiles.length === 0}
                    >
                        Upload Files
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

