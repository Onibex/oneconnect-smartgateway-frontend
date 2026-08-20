/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import axios from "axios";
import React, { useCallback, useEffect, useState } from "react";
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Button,
    Typography,
    IconButton
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete'; // <-- Añadir el ícono
import { toast } from 'react-hot-toast'; // <-- Añadir para notificaciones
import Swal from 'sweetalert2';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useSettings } from "../../../../../hooks/use-settings";
import AddIcon from '@mui/icons-material/Add';
import NextLink from 'next/link';
import { useRouter } from "next/router";
import { OCIdWorkspace } from "../../../id/oc-id-workspace";

export const OCCustomerWorkspaces = ({ customerEmail, customerStatus }) => {

    const getValues = (settings) => ({
        theme: settings.theme,
    });
    const [theme, setTheme] = useState("");
    const { settings, saveSettings } = useSettings();
    const [values, setValues] = useState(getValues(settings));

    useEffect(() => {
        setValues(getValues(settings));
    }, [settings]);

    const [workspaces, setWorkspaces] = useState([]);

    const [workspaceComponent, setWorkspaceComponent] = useState("general");
    const [workspaceInfo, setWorkspaceInfo] = useState({});
    const enableWorkspaceCreation = process.env.NEXT_PUBLIC_ENABLE_WORKSPACE_CREATION === 'true';

    const config = {
        headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
    };

    const router = useRouter();

    const { workspaceId } = router.query;

    const handleGoBack = () => {
        router.push(
            router.pathname,
            undefined,
            { shallow: true }
        );
    };


    const handleDeleteWorkspace = (workspaceId, workspaceName) => {
        // 1. Mostrar diálogo de confirmación con SweetAlert2
        Swal.fire({
            title: `Delete '${workspaceName}'?`,
            text: "This action cannot be undone. All associated resources will be deleted.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Delete'
        }).then((result) => {
            // 2. Si el usuario confirma, proceder con el borrado
            if (result.isConfirmed) {
                const deletePromise = axios.delete(
                    `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/workspace/${workspaceId}`,
                    config
                );

                // 3. Usar toast.promise para la retroalimentación
                toast.promise(deletePromise, {
                    loading: `Deleting ${workspaceName}...`,
                    success: () => {
                        // 4. Actualizar el estado para remover el workspace de la UI
                        setWorkspaces(currentWorkspaces =>
                            currentWorkspaces.filter(ws => ws.id !== workspaceId)
                        );
                        return `${workspaceName} deleted successfully!`;
                    },
                    error: (error) => {
                        // Manejo de errores robusto
                        if (error.response && error.response.status === 401) {
                            // Manejar expiración de token si es necesario
                            return 'Session expired. Please log in again.';
                        }
                        return 'An error occurred while deleting the workspace.';
                    }
                });
            }
        });
    };


    const getWorkspacesByEmail = async (email) => {
        axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/workspace/company/${email}`, config)
            .then(async (response) => {
                setWorkspaces(response.data);
                const adminWorkspacesData = response.data ? response.data.map(ws => ({ topicPrefix: ws.topicPrefix, sapEnvironment: ws.sapEnvironment })) : [];
                sessionStorage.setItem('adminUserWorkspacesNames', JSON.stringify(adminWorkspacesData));

            }).catch((error) => {
                if (error.response.status == 401) {
                    toast(t('Token has expired. Please log in again'), {
                        icon: '⌛',
                        duration: 10000
                    });
                    handleLogout()
                    router.push('/');
                } else {
                    toast.error(t('An error occurred: ') + error);
                }
            })
    }

    useEffect(() => {
        getWorkspacesByEmail(customerEmail);
        localStorage.setItem("customerEmail", customerEmail)
    }, [])

    const changeWorkspaceComponent = (component, workspace) => {
        setWorkspaceComponent(component);
        setWorkspaceInfo(workspace);
    };

    return (
        <>

            {workspaceId ? (

                <OCIdWorkspace onGoBack={handleGoBack} isAdminView={true} />

            ) : (
                <Box sx={{ width: '100%' }}>
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            "& > :not(style)": { m: 1 },
                            marginBottom: "40px",
                        }}
                    >
                        <Typography variant='h2'><strong>SAP Link</strong></Typography>

                        {enableWorkspaceCreation ? (
                            <NextLink
                                href={'/dashboard/new-workspace'}
                                passHref
                            >
                                <Button
                                    variant="contained"
                                    size="large"
                                    startIcon={<AddIcon />}
                                    disabled={customerStatus !== 'PENDING' ? false : true}
                                >
                                    Add SAP Link
                                </Button>
                            </NextLink>
                        ) : (
                            <></>
                        )}


                    </Box>

                    {workspaces.length !== 0 ? (
                        <>
                            <Box sx={{ width: '100%' }}>

                                <TableContainer component={Paper}>
                                    <Table sx={{ minWidth: 650 }} aria-label="simple table">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>SAP Lik</TableCell>
                                                <TableCell align="left">Partition</TableCell>
                                                <TableCell align="left">Environment</TableCell>
                                                <TableCell align="left">Replicas</TableCell>
                                                <TableCell align="center">Go to workspace</TableCell>

                                                {enableWorkspaceCreation && (
                                                    <TableCell align="center">Actions</TableCell>
                                                )}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {workspaces.map((workspace) => (
                                                <TableRow
                                                    key={workspace.id}
                                                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                                >
                                                    <TableCell component="th" scope="row">
                                                        {workspace.topicPrefix}
                                                    </TableCell>
                                                    <TableCell align="left">{workspace.kafkaConfiguration?.partition || ""}</TableCell>
                                                    <TableCell align="left">{workspace.sapEnvironment}</TableCell>
                                                    <TableCell align="left">{workspace.kafkaConfiguration?.replicas || ""}</TableCell>
                                                    <TableCell align="center">
                                                        <Button
                                                            variant="contained"
                                                            endIcon={<ArrowForwardIcon />}
                                                            onClick={() => {
                                                                router.push(
                                                                    {
                                                                        pathname: router.pathname,
                                                                        query: {
                                                                            workspaceId: workspace.id,
                                                                            workspaceName: workspace.topicPrefix
                                                                        },
                                                                    },
                                                                    undefined,
                                                                    { shallow: true }
                                                                );
                                                            }}
                                                        >
                                                            Go
                                                        </Button>
                                                    </TableCell>
                                                    {enableWorkspaceCreation && (
                                                        <TableCell align="center">
                                                            <IconButton
                                                                aria-label="delete"
                                                                color="error"
                                                                onClick={() => handleDeleteWorkspace(workspace.id, workspace.topicPrefix)}
                                                            >
                                                                <DeleteIcon />
                                                            </IconButton>
                                                        </TableCell>
                                                    )}
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Box>
                        </>
                    ) : (
                        <Box sx={{ width: '100%' }}>
                            <Box
                                sx={{
                                    width: "100%",
                                    backgroundColor: values.theme === "light" ? "#5395CB50" : "#5395CB50",
                                    height: "70px",
                                    display: "flex",
                                    justifyContent: "flex-start",
                                    alignItems: "center",
                                    paddingLeft: "30px"
                                }}
                            >
                                <Typography
                                    color="#5395CB"
                                    sx={{
                                        textAlign: "center"
                                    }}
                                >
                                    There are no workspaces created
                                </Typography>
                            </Box>
                        </Box>
                    )}
                </Box>
            )}
        </>
    );
}