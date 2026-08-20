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
  TextField,
  Button,
  Typography,
  Divider
} from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faCogs, faServer, faMicrochip } from '@fortawesome/free-solid-svg-icons';

export const AskSapViewDialog = ({ open, onClose, config, t }) => {
  if (!config) return null;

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
        <Typography variant="h6">{t('Ask Sap Configuration')}: {config.topicPrefix}</Typography>
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant="subtitle2" color="primary" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <FontAwesomeIcon icon={faServer} size="sm" />
          {t('General Information')}
        </Typography>
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t("Topic Prefix")} value={config.topicPrefix || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t("SAP Environment")} value={config.sapEnvironment || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t("Username")} value={config.oneConnectUser || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t("Password")} value={config.oneConnectPassword || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label={t("Kafka Secret")} value={config.kafkaSecretId || ""} disabled variant="filled" />
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        <Typography variant="subtitle2" color="primary" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <FontAwesomeIcon icon={faCogs} size="sm" />
          {t('Kafka Configuration')}
        </Typography>
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <TextField fullWidth label={t("Partitions")} value={config.kafkaConfiguration?.partition || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField fullWidth label={t("Replicas")} value={config.kafkaConfiguration?.replicas || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField fullWidth label={t("Retention (ms)")} value={config.kafkaConfiguration?.retention || ""} disabled variant="filled" />
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        <Typography variant="subtitle2" color="primary" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <FontAwesomeIcon icon={faMicrochip} size="sm" />
          {t('Resources')}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t("CPU Requests")} value={config.requestsCpu || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t("Memory Requests")} value={config.requestsMemory || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t("CPU Limits")} value={config.limitsCpu || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t("Memory Limits")} value={config.limitsMemory || ""} disabled variant="filled" />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 2, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'neutral.800' : '#f8f9fa' }}>
        <Button onClick={onClose} variant="outlined">{t('Close')}</Button>
      </DialogActions>
    </Dialog>
  );
};
