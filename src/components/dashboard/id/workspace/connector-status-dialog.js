/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Button,
  Typography,
  CircularProgress,
  Box,
  Chip,
  Card,
  CardContent,
  Divider,
  IconButton,
  Tooltip as MuiTooltip
} from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInfoCircle, faSync, faCopy, faExclamationTriangle, faCheckCircle, faTasks } from '@fortawesome/free-solid-svg-icons';
import { CopyToClipboard } from "react-copy-to-clipboard";
import swal from "sweetalert2";

export const ConnectorStatusDialog = ({ open, onClose, connector, statusDetails, loading, onRefresh, t }) => {
  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'RUNNING': return 'success';
      case 'UNASSIGNED': return 'warning';
      case 'PAUSED': return 'secondary';
      case 'FAILED': return 'error';
      default: return 'default';
    }
  };

  const handleCopySuccess = () => {
    swal.fire({
      title: t("Trace Copied"),
      text: t("The stack trace has been copied to the clipboard"),
      icon: "success",
      showConfirmButton: false,
      timer: 1500,
    });
  };

  // Extract variables
  const connState = statusDetails?.connector?.state || connector?.status || "UNKNOWN";
  const connWorker = statusDetails?.connector?.worker_id || "N/A";
  const connVersion = statusDetails?.connector?.version || "N/A";
  const connType = statusDetails?.type || "N/A";
  const trace = statusDetails?.connector?.trace;
  const tasks = statusDetails?.tasks || [];
  const errorMsg = statusDetails?.error;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: 24,
          backgroundImage: 'none',
        }
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1.5,
          bgcolor: (theme) => theme.palette.mode === 'dark' ? 'neutral.800' : '#f8f9fa',
          px: 3,
          py: 2
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <FontAwesomeIcon icon={faInfoCircle} style={{ color: '#5195c8', fontSize: '1.25rem' }} />
          <Typography variant="h6" fontWeight="bold">
            {t('Connector Status')}: {connector?.connectorName}
          </Typography>
        </Box>
        {onRefresh && !loading && (
          <MuiTooltip title={t("Refresh Status")}>
            <IconButton onClick={onRefresh} size="small" sx={{ color: 'primary.main' }}>
              <FontAwesomeIcon icon={faSync} size="sm" />
            </IconButton>
          </MuiTooltip>
        )}
      </DialogTitle>

      <DialogContent dividers sx={{ p: 3 }}>
        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 6, gap: 2 }}>
            <CircularProgress size={40} thickness={4} />
            <Typography variant="body2" color="text.secondary">
              {t('Loading status details...')}
            </Typography>
          </Box>
        ) : errorMsg ? (
          <Box sx={{ p: 3, borderRadius: 2, bgcolor: 'error.lightest', border: '1px solid', borderColor: 'error.light', display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            <FontAwesomeIcon icon={faExclamationTriangle} style={{ color: '#d32f2f', marginTop: 3 }} />
            <Box>
              <Typography variant="subtitle2" color="error.main" fontWeight="bold" sx={{ mb: 0.5 }}>
                {t('Error Retrieving Status')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {errorMsg}
              </Typography>
            </Box>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {/* General Connector Info */}
            <Grid item xs={12}>
              <Card variant="outlined" sx={{ borderRadius: 2, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'neutral.900' : '#fafafa' }}>
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                  <Grid container spacing={2}>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                        {t('State')}
                      </Typography>
                      <Chip
                        label={connState}
                        size="small"
                        color={getStatusColor(connState)}
                        sx={{ fontWeight: 'bold', textTransform: 'uppercase', mt: 0.5, fontSize: '0.75rem' }}
                      />
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                        {t('Type')}
                      </Typography>
                      <Typography variant="body2" fontWeight="medium" sx={{ mt: 0.5 }}>
                        {connType}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                        {t('Worker ID')}
                      </Typography>
                      <Typography variant="body2" fontWeight="medium" sx={{ mt: 0.5, wordBreak: 'break-all' }}>
                        {connWorker}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                        {t('Version')}
                      </Typography>
                      <Typography variant="body2" fontWeight="medium" sx={{ mt: 0.5 }}>
                        {connVersion}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {trace && (
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle2" fontWeight="bold" color="error.main" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <FontAwesomeIcon icon={faExclamationTriangle} />
                    {t('Failure Exception Trace')}
                  </Typography>
                  <CopyToClipboard text={trace} onCopy={handleCopySuccess}>
                    <Button
                      size="small"
                      variant="outlined"
                      color="secondary"
                      startIcon={<FontAwesomeIcon icon={faCopy} />}
                      sx={{ textTransform: 'none', borderRadius: 1.5 }}
                    >
                      {t('Copy Trace')}
                    </Button>
                  </CopyToClipboard>
                </Box>
                <Box
                  component="pre"
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: '#1e1e1e',
                    color: '#ff6b6b',
                    fontFamily: 'Consolas, Monaco, Courier New, monospace',
                    fontSize: '0.8rem',
                    overflowX: 'auto',
                    maxHeight: '260px',
                    border: '1px solid #333',
                    boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)'
                  }}
                >
                  {trace}
                </Box>
              </Grid>
            )}

            {/* Tasks Details */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <FontAwesomeIcon icon={faTasks} style={{ color: '#5195c8' }} />
                {t('Tasks Status')} ({tasks.length})
              </Typography>
              {tasks.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', pl: 1 }}>
                  {t('No tasks are running or registered for this connector.')}
                </Typography>
              ) : (
                <Grid container spacing={2}>
                  {tasks.map((task) => (
                    <Grid item xs={12} sm={6} key={task.id}>
                      <Card variant="outlined" sx={{ borderRadius: 2 }}>
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                            <Typography variant="subtitle2" fontWeight="bold" color="primary.main">
                              {t('Task')} #{task.id}
                            </Typography>
                            <Chip
                              label={task.state}
                              size="small"
                              color={getStatusColor(task.state)}
                              sx={{ fontWeight: 'bold', textTransform: 'uppercase', fontSize: '9px' }}
                            />
                          </Box>
                          <Divider sx={{ my: 1 }} />
                          <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                            <span>{t('Worker ID')}:</span>
                            <span style={{ fontWeight: 500, wordBreak: 'break-all', textAlign: 'right', paddingLeft: 10 }}>{task.worker_id}</span>
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>{t('Version')}:</span>
                            <span style={{ fontWeight: 500 }}>{task.version}</span>
                          </Typography>

                          {task.trace && (
                            <Box sx={{ mt: 1.5 }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                <Typography variant="caption" color="error" fontWeight="bold">
                                  {t('Exception Trace')}:
                                </Typography>
                                <CopyToClipboard text={task.trace} onCopy={handleCopySuccess}>
                                  <IconButton size="small" sx={{ p: 0.2, color: 'text.secondary' }}>
                                    <FontAwesomeIcon icon={faCopy} style={{ fontSize: '10px' }} />
                                  </IconButton>
                                </CopyToClipboard>
                              </Box>
                              <Box
                                component="pre"
                                sx={{
                                  p: 1,
                                  borderRadius: 1,
                                  bgcolor: '#1e1e1e',
                                  color: '#ff6b6b',
                                  fontFamily: 'Consolas, Monaco, Courier New, monospace',
                                  fontSize: '0.75rem',
                                  overflowX: 'auto',
                                  maxHeight: '120px',
                                  border: '1px solid #333'
                                }}
                              >
                                {task.trace}
                              </Box>
                            </Box>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Grid>
          </Grid>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2.5, px: 3, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'neutral.800' : '#f8f9fa' }}>
        {onRefresh && loading && (
          <Button disabled startIcon={<CircularProgress size={16} />}>
            {t('Refreshing...')}
          </Button>
        )}
        <Button onClick={onClose} variant="contained" sx={{ px: 3, borderRadius: 2 }}>
          {t('Close')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
