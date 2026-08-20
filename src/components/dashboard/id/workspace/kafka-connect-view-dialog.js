/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  TextField,
  Button,
  Typography,
  Divider,
  Chip,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faCogs } from '@fortawesome/free-solid-svg-icons';

export const KafkaConnectViewDialog = ({ open, onClose, config, t }) => {
  if (!config) return null;

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'running':
      case 'ready':
        return 'success';
      case 'pending':
      case 'deploying':
        return 'warning';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: { borderRadius: 2 } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'neutral.800' : '#f8f9fa' }}>
        <FontAwesomeIcon icon={faEye} style={{ color: '#5195c8' }} />
        <Typography variant="h6">{t('Kafka Connect Configuration')}</Typography>
        {config.status && (
          <Chip label={config.status} size="small" color={getStatusColor(config.status)} sx={{ ml: 1 }} />
        )}
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant="subtitle2" color="primary" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <FontAwesomeIcon icon={faCogs} size="sm" />
          {t('Deployment')}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t('Deployment name')} value={config.deploymentName || ''} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t('Status')} value={config.status || ''} disabled variant="filled" />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label={t('Service URL')} value={config.serviceUrl || ''} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t('Kafka Secret ID')} value={config.kafkaSecretId || ''} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label={t('Created at')}
              value={config.createdAt ? new Date(config.createdAt).toLocaleString() : ''}
              disabled
              variant="filled"
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 2, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'neutral.800' : '#f8f9fa' }}>
        <Button onClick={onClose} variant="outlined">{t('Close')}</Button>
      </DialogActions>
    </Dialog>
  );
};
