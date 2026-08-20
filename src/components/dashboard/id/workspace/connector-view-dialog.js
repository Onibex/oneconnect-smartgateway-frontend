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
  Typography
} from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye } from '@fortawesome/free-solid-svg-icons';

export const ViewConnectorDialog = ({ open, onClose, connector, t }) => {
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
        <Typography variant="h6">{t('Connector Configuration')}: {connector?.name}</Typography>
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t("Connector Name")} value={connector?.connectorName || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t("Tasks Max")} value={connector?.tasksMax || "1"} disabled variant="filled" />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label={t("Topics Regex")} value={connector?.topicsRegex || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label={t("Topics")} value={connector?.topics || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t("Status")} value={connector?.status || ""} disabled variant="filled" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label={t("Kafka Secret")} value={connector?.kafkaSecretName || ""} disabled variant="filled" />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 2, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'neutral.800' : '#f8f9fa' }}>
        <Button onClick={onClose} variant="outlined">{t('Close')}</Button>
      </DialogActions>
    </Dialog>
  );
};
