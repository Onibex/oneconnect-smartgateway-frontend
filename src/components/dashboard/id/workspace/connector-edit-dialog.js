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
  CircularProgress,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPen } from '@fortawesome/free-solid-svg-icons';

export const UpdateConnectorDialog = ({
  open,
  onClose,
  editingConfig,
  loadingConfig,
  kafkaSecrets,
  onConfigFieldChange,
  onUpdateConnector,
  setEditingConfig,
  configJsonText,
  configJsonError,
  onConfigJsonChange,
  t
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: { borderRadius: 2 } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, bgcolor: '#f8f9fa' }}>
        <FontAwesomeIcon icon={faPen} style={{ color: '#0288d1' }} />
        <Typography variant="h6">{t('Update Connector Configuration')}</Typography>
      </DialogTitle>
      <DialogContent dividers>
        {loadingConfig ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
            <CircularProgress />
          </Box>
        ) : editingConfig ? (
          <>
            <Typography variant="subtitle2" sx={{ mb: 3, mt: 1, color: 'text.secondary' }}>
              {t('Modify the settings below to update the connector behavior.')}
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>{t('Kafka Secret')}</InputLabel>
                  <Select
                    value={editingConfig.kafkaSecretId}
                    label={t('Kafka Secret')}
                    onChange={(e) => setEditingConfig({ ...editingConfig, kafkaSecretId: e.target.value })}
                  >
                    {kafkaSecrets.map((secret) => (
                      <MenuItem key={secret.id} value={secret.id}>
                        {secret.secretName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {editingConfig.connectorClass?.includes('KustoSinkConnector') ? (
                <>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Ingestion URL")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['kusto.ingestion.url'] || ''} onChange={(e) => onConfigFieldChange('kusto.ingestion.url', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Query URL")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['kusto.query.url'] || ''} onChange={(e) => onConfigFieldChange('kusto.query.url', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("AAD Auth App Key")}
                    </Typography>
                    <TextField fullWidth type="password" value={editingConfig.config?.['aad.auth.appkey'] || ''} onChange={(e) => onConfigFieldChange('aad.auth.appkey', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("AAD Auth App ID")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['aad.auth.appid'] || ''} onChange={(e) => onConfigFieldChange('aad.auth.appid', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("AAD Auth Authority")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['aad.auth.authority'] || ''} onChange={(e) => onConfigFieldChange('aad.auth.authority', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Database")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['kusto.tables.topics.mapping'] ? JSON.parse(editingConfig.config['kusto.tables.topics.mapping'])[0]?.db : ''} onChange={(e) => {
                      // Update kusto.tables.topics.mapping with new db
                      const currentMapping = editingConfig.config?.['kusto.tables.topics.mapping'] ? JSON.parse(editingConfig.config['kusto.tables.topics.mapping']) : [];
                      const updatedMapping = currentMapping.map(item => ({ ...item, db: e.target.value }));
                      onConfigFieldChange('kusto.tables.topics.mapping', JSON.stringify(updatedMapping));
                    }} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Table")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['kusto.tables.topics.mapping'] ? JSON.parse(editingConfig.config['kusto.tables.topics.mapping'])[0]?.table : ''} onChange={(e) => {
                      // Update kusto.tables.topics.mapping with new table
                      const currentMapping = editingConfig.config?.['kusto.tables.topics.mapping'] ? JSON.parse(editingConfig.config['kusto.tables.topics.mapping']) : [];
                      const updatedMapping = currentMapping.map(item => ({ ...item, table: e.target.value }));
                      onConfigFieldChange('kusto.tables.topics.mapping', JSON.stringify(updatedMapping));
                    }} />
                  </Grid>
                </>
              ) : editingConfig.connectorClass?.includes('BigQuerySinkConnector') ? (
                <>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Project")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['project'] || ''} onChange={(e) => onConfigFieldChange('project', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Default Dataset")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['defaultDataset'] || ''} onChange={(e) => onConfigFieldChange('defaultDataset', e.target.value)} />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Keyfile")}
                    </Typography>
                    <TextField fullWidth type="password" value={editingConfig.config?.['keyfile'] || ''} onChange={(e) => onConfigFieldChange('keyfile', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Kafka Key Field Name")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['kafkaKeyFieldName'] || ''} onChange={(e) => onConfigFieldChange('kafkaKeyFieldName', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Datasets")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['datasets'] || ''} onChange={(e) => onConfigFieldChange('datasets', e.target.value)} />
                  </Grid>
                </>
              ) : editingConfig.connectorClass?.includes('S3SinkConnector') ? (
                <>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Bucket Name")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['s3.bucket.name'] || ''} onChange={(e) => onConfigFieldChange('s3.bucket.name', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Region")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['s3.region'] || ''} onChange={(e) => onConfigFieldChange('s3.region', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Access Key ID")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['aws.access.key.id'] || ''} onChange={(e) => onConfigFieldChange('aws.access.key.id', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Secret Access Key")}
                    </Typography>
                    <TextField fullWidth type="password" value={editingConfig.config?.['aws.secret.access.key'] || ''} onChange={(e) => onConfigFieldChange('aws.secret.access.key', e.target.value)} />
                  </Grid>
                </>
              ) : editingConfig.connectorClass?.includes('GcsSinkConnector') ? (
                <>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Bucket Name")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['gcs.bucket.name'] || ''} onChange={(e) => onConfigFieldChange('gcs.bucket.name', e.target.value)} />
                  </Grid>
                </>
              ) : editingConfig.connectorClass?.includes('HttpSinkConnector') ? (
                <>
                  <Grid item xs={12}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("HTTP URL")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['http.url'] || ''} onChange={(e) => onConfigFieldChange('http.url', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Wrap Payload Field")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['transforms.wrapPayload.field'] || 'payload'} onChange={(e) => onConfigFieldChange('transforms.wrapPayload.field', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Authorization Type")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['http.authorization.type'] || 'oauth2'} onChange={(e) => onConfigFieldChange('http.authorization.type', e.target.value)} />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("OAuth2 Access Token URL")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['oauth2.access.token.url'] || ''} onChange={(e) => onConfigFieldChange('oauth2.access.token.url', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("OAuth2 Client ID")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['oauth2.client.id'] || ''} onChange={(e) => onConfigFieldChange('oauth2.client.id', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("OAuth2 Client Secret")}
                    </Typography>
                    <TextField fullWidth type="password" value={editingConfig.config?.['oauth2.client.secret'] || ''} onChange={(e) => onConfigFieldChange('oauth2.client.secret', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("OAuth2 Client Scope")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['oauth2.client.scope'] || 'openid'} onChange={(e) => onConfigFieldChange('oauth2.client.scope', e.target.value)} />
                  </Grid>
                </>
              ) : editingConfig.connectorClass?.includes('IcebergSinkConnector') ? (
                <>
                  <Grid item xs={12}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Iceberg Tables")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['iceberg.tables'] || ''} onChange={(e) => onConfigFieldChange('iceberg.tables', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Catalog")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['iceberg.catalog.catalog'] || ''} onChange={(e) => onConfigFieldChange('iceberg.catalog.catalog', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Catalog Type")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['iceberg.catalog.type'] || 'rest'} onChange={(e) => onConfigFieldChange('iceberg.catalog.type', e.target.value)} />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Catalog URI")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['iceberg.catalog.uri'] || ''} onChange={(e) => onConfigFieldChange('iceberg.catalog.uri', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Warehouse")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['iceberg.catalog.warehouse'] || ''} onChange={(e) => onConfigFieldChange('iceberg.catalog.warehouse', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("S3 Endpoint")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['iceberg.catalog.s3.endpoint'] || ''} onChange={(e) => onConfigFieldChange('iceberg.catalog.s3.endpoint', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Client Region")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['iceberg.catalog.client.region'] || ''} onChange={(e) => onConfigFieldChange('iceberg.catalog.client.region', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Account Id Header")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['iceberg.catalog.header.AccountId'] || ''} onChange={(e) => onConfigFieldChange('iceberg.catalog.header.AccountId', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("IBM IAM API Key")}
                    </Typography>
                    <TextField fullWidth type="password" value={editingConfig.config?.['iceberg.ibm.iam.api-key'] || ''} onChange={(e) => onConfigFieldChange('iceberg.ibm.iam.api-key', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("S3 Access Key ID")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['iceberg.catalog.s3.access-key-id'] || ''} onChange={(e) => onConfigFieldChange('iceberg.catalog.s3.access-key-id', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("S3 Secret Access Key")}
                    </Typography>
                    <TextField fullWidth type="password" value={editingConfig.config?.['iceberg.catalog.s3.secret-access-key'] || ''} onChange={(e) => onConfigFieldChange('iceberg.catalog.s3.secret-access-key', e.target.value)} />
                  </Grid>
                </>
              ) : editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? (
                <>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("DB Hostname")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['db.hostname'] || ''} onChange={(e) => onConfigFieldChange('db.hostname', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("DB Port")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['db.port'] || ''} onChange={(e) => onConfigFieldChange('db.port', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("DB Database")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['db.database'] || ''} onChange={(e) => onConfigFieldChange('db.database', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("DB Username")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['db.username'] || ''} onChange={(e) => onConfigFieldChange('db.username', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("DB Password")}
                    </Typography>
                    <TextField fullWidth type="password" value={editingConfig.config?.['db.password'] || ''} onChange={(e) => onConfigFieldChange('db.password', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("DB SSL Mode")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['db.ssl.mode'] || 'prefer'}
                      onChange={(e) => onConfigFieldChange('db.ssl.mode', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="disable">disable</option>
                      <option value="allow">allow</option>
                      <option value="prefer">prefer</option>
                      <option value="require">require</option>
                      <option value="verify-ca">verify-ca</option>
                      <option value="verify-full">verify-full</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Debezium Server Name")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['debezium.server.name'] || ''} onChange={(e) => onConfigFieldChange('debezium.server.name', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Debezium Server ID")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['debezium.server.id'] || '1'} onChange={(e) => onConfigFieldChange('debezium.server.id', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Debezium Plugin Name")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['debezium.plugin.name'] || 'pgoutput'} onChange={(e) => onConfigFieldChange('debezium.plugin.name', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Debezium Slot Name")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['debezium.slot.name'] || ''} onChange={(e) => onConfigFieldChange('debezium.slot.name', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Debezium Schema Include List")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['debezium.schema.include.list'] || 'public'} onChange={(e) => onConfigFieldChange('debezium.schema.include.list', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Debezium Table Include List")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['debezium.table.include.list'] || ''} onChange={(e) => onConfigFieldChange('debezium.table.include.list', e.target.value)} />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Stored Procedures Names")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['stored.procedures.names'] || ''} onChange={(e) => onConfigFieldChange('stored.procedures.names', e.target.value)} />
                  </Grid>
                </>
              ) : editingConfig.connectorClass?.includes('DataLake') ? (
                <>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Host Name")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['connection.host_name'] || ''} onChange={(e) => onConfigFieldChange('connection.host_name', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("HTTP Path")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['connection.httpPath'] || ''} onChange={(e) => onConfigFieldChange('connection.httpPath', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Connection Catalog")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['connection.ConnCatalog'] || ''} onChange={(e) => onConfigFieldChange('connection.ConnCatalog', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Connection Schema")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['connection.ConnSchema'] || ''} onChange={(e) => onConfigFieldChange('connection.ConnSchema', e.target.value)} />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Access Token")}
                    </Typography>
                    <TextField fullWidth type="password" value={editingConfig.config?.['connection.Auth_AccessToken'] || ''} onChange={(e) => onConfigFieldChange('connection.Auth_AccessToken', e.target.value)} />
                  </Grid>
                </>
              ) : (
                <>
                  <Grid item xs={12}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("JDBC Connection URL")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['connection.url'] || ''} onChange={(e) => onConfigFieldChange('connection.url', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Connection User")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['connection.user'] || ''} onChange={(e) => onConfigFieldChange('connection.user', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Connection Password")}
                    </Typography>
                    <TextField fullWidth type="password" value={editingConfig.config?.['connection.password'] || ''} onChange={(e) => onConfigFieldChange('connection.password', e.target.value)} />
                  </Grid>
                  {!editingConfig.connectorClass?.includes('Hana') && editingConfig.config?.['dialect.name'] !== 'PrestoDatabaseDialect' && (
                    <Grid item xs={12} md={6}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t("Max Pool Size")}
                      </Typography>
                      <TextField fullWidth type="number" value={editingConfig.config?.['connection.maximumPoolSize'] || '1'} onChange={(e) => onConfigFieldChange('connection.maximumPoolSize', e.target.value)} />
                    </Grid>
                  )}
                </>
              )}

              {!editingConfig.connectorClass?.includes('KustoSinkConnector') && !editingConfig.connectorClass?.includes('BigQuerySinkConnector') && !editingConfig.connectorClass?.includes('S3SinkConnector') && !editingConfig.connectorClass?.includes('GcsSinkConnector') && !editingConfig.connectorClass?.includes('HttpSinkConnector') && !editingConfig.connectorClass?.includes('IcebergSinkConnector') && !editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') && editingConfig.config?.['dialect.name'] !== 'PrestoDatabaseDialect' && (
                <>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Idle Timeout (ms)")}
                    </Typography>
                    <TextField fullWidth type="number" value={editingConfig.config?.['connection.idleTimeout'] || '30000'} onChange={(e) => onConfigFieldChange('connection.idleTimeout', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Connection Timeout (ms)")}
                    </Typography>
                    <TextField fullWidth type="number" value={editingConfig.config?.['connection.timeout'] || '10000'} onChange={(e) => onConfigFieldChange('connection.timeout', e.target.value)} />
                  </Grid>
                </>
              )}

              {!editingConfig.connectorClass?.includes('KustoSinkConnector') && (
                <Grid item xs={12}>
                  <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                    {editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? t('Kafka Topic Regex') : t('Topics Regex')}
                  </Typography>
                  <TextField
                    fullWidth
                    value={editingConfig.config?.[editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? 'kafka.topic.regex' : 'topics.regex'] || ''}
                    onChange={(e) => onConfigFieldChange(editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? 'kafka.topic.regex' : 'topics.regex', e.target.value)}
                    helperText={editingConfig.config?.[editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? 'kafka.topic' : 'topics'] ? t('Disabled because Topics is filled') : ''}
                    disabled={Boolean(editingConfig.config?.[editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? 'kafka.topic' : 'topics'])}
                  />
                </Grid>
              )}

              <Grid item xs={12}>
                <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                  {editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? t('Kafka Topic') : t('Topics')}
                </Typography>
                <TextField
                  fullWidth
                  placeholder={t("Comma-separated topics")}
                  value={editingConfig.config?.[editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? 'kafka.topic' : 'topics'] || ''}
                  onChange={(e) => {
                    const topicsFieldKey = editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? 'kafka.topic' : 'topics';
                    onConfigFieldChange(topicsFieldKey, e.target.value);
                    if (editingConfig.connectorClass?.includes('KustoSinkConnector')) {
                      // Update kusto.tables.topics.mapping when topics change
                      const topicsArray = e.target.value ? e.target.value.split(',') : [];
                      const currentMapping = editingConfig.config?.['kusto.tables.topics.mapping'] ? JSON.parse(editingConfig.config['kusto.tables.topics.mapping']) : [];
                      const currentDb = currentMapping[0]?.db || '';
                      const currentTable = currentMapping[0]?.table || '';
                      const updatedMapping = topicsArray.map(topic => ({
                        topic: topic.trim(),
                        db: currentDb,
                        table: currentTable,
                        format: 'avro'
                      }));
                      onConfigFieldChange('kusto.tables.topics.mapping', JSON.stringify(updatedMapping));
                    }
                  }}
                  helperText={editingConfig.connectorClass?.includes('KustoSinkConnector') ? '' : (editingConfig.config?.[editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? 'kafka.topic.regex' : 'topics.regex'] ? t('Disabled because Topics Regex is filled') : '')}
                  disabled={!editingConfig.connectorClass?.includes('KustoSinkConnector') && Boolean(editingConfig.config?.[editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? 'kafka.topic.regex' : 'topics.regex'])}
                />
              </Grid>

              {!editingConfig.connectorClass?.includes('KustoSinkConnector') && !editingConfig.connectorClass?.includes('BigQuerySinkConnector') && !editingConfig.connectorClass?.includes('S3SinkConnector') && !editingConfig.connectorClass?.includes('GcsSinkConnector') && !editingConfig.connectorClass?.includes('HttpSinkConnector') && !editingConfig.connectorClass?.includes('IcebergSinkConnector') && !editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') && (
                <>
                  <Grid item xs={12}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t('Insert Mode')}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['insert.mode'] || 'UPSERT'}
                      onChange={(e) => onConfigFieldChange('insert.mode', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="INSERT">INSERT</option>
                      <option value="UPSERT">UPSERT</option>
                      <option value="UPDATE">UPDATE</option>
                    </TextField>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t('PK Mode')}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['pk.mode'] || 'record_key'}
                      onChange={(e) => onConfigFieldChange('pk.mode', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="record_key">record_key</option>
                      <option value="record_value">record_value</option>
                      <option value="none">none</option>
                    </TextField>
                  </Grid>
                </>
              )}

              <Grid item xs={12} md={6}>
                <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                  {t('Tasks Max')}
                </Typography>
                <TextField
                  fullWidth
                  type="number"
                  value={editingConfig.config?.['tasks.max'] || '1'}
                  onChange={(e) => onConfigFieldChange('tasks.max', e.target.value)}
                />
              </Grid>

              {!editingConfig.connectorClass?.includes('KustoSinkConnector') && !editingConfig.connectorClass?.includes('BigQuerySinkConnector') && !editingConfig.connectorClass?.includes('S3SinkConnector') && !editingConfig.connectorClass?.includes('GcsSinkConnector') && !editingConfig.connectorClass?.includes('HttpSinkConnector') && !editingConfig.connectorClass?.includes('IcebergSinkConnector') && !editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') && (
                <>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Onibex License")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['onibex.license'] || ''} onChange={(e) => onConfigFieldChange('onibex.license', e.target.value)} />
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t('Auto Create')}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['auto.create'] || 'true'}
                      onChange={(e) => onConfigFieldChange('auto.create', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t('Auto Evolve')}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['auto.evolve'] || 'true'}
                      onChange={(e) => onConfigFieldChange('auto.evolve', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t('Delete Enabled')}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['delete.enabled'] || 'true'}
                      onChange={(e) => onConfigFieldChange('delete.enabled', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                </>
              )}

              {(editingConfig.connectorClass?.includes('Hana') || editingConfig.connectorClass?.includes('DataLake') || editingConfig.config?.['dialect.name'] === 'PrestoDatabaseDialect') && (
                <Grid item xs={12} md={4}>
                  <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                    {t('Timestamp Field')}
                  </Typography>
                  <TextField
                    fullWidth
                    placeholder="e.g. event_ts"
                    value={editingConfig.config?.['transforms.ExtractTimestamp.timestamp.field'] || 'event_ts'}
                    onChange={(e) => onConfigFieldChange('transforms.ExtractTimestamp.timestamp.field', e.target.value)}
                  />
                </Grid>
              )}

              {editingConfig.config?.['dialect.name'] === 'PrestoDatabaseDialect' && (
                <>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t('Max Poll Records')}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['consumer.override.max.poll.records'] || '5'}
                      onChange={(e) => onConfigFieldChange('consumer.override.max.poll.records', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t('Max Poll Interval (ms)')}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['consumer.override.max.poll.interval.ms'] || '3600000'}
                      onChange={(e) => onConfigFieldChange('consumer.override.max.poll.interval.ms', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t('Batch Size')}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['batch.size'] || '5'}
                      onChange={(e) => onConfigFieldChange('batch.size', e.target.value)}
                    />
                  </Grid>
                </>
              )}

              {editingConfig.connectorClass?.includes('DataLake') && (
                <Grid item xs={12} md={8}>
                  <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                    {t('PK Fields')}
                  </Typography>
                  <TextField
                    fullWidth
                    placeholder="e.g. id,name"
                    value={editingConfig.config?.['pk.fields'] || ''}
                    onChange={(e) => onConfigFieldChange('pk.fields', e.target.value)}
                  />
                </Grid>
              )}

              {editingConfig.connectorClass?.includes('Hana') && (
                <>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t('Batch Size')}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['batch.size'] || '100'}
                      onChange={(e) => onConfigFieldChange('batch.size', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t('Offset Flush Interval (ms)')}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['offset.flush.interval.ms'] || '500'}
                      onChange={(e) => onConfigFieldChange('offset.flush.interval.ms', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t('Auto Offset Reset')}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['auto.offset.reset'] || 'latest'}
                      onChange={(e) => onConfigFieldChange('auto.offset.reset', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="latest">latest</option>
                      <option value="earliest">earliest</option>
                    </TextField>
                  </Grid>
                </>
              )}

              {editingConfig.connectorClass?.includes('KustoSinkConnector') && (
                <>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Flush Size Bytes")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['flush.size.bytes'] || ''} onChange={(e) => onConfigFieldChange('flush.size.bytes', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Flush Interval (ms)")}
                    </Typography>
                    <TextField fullWidth value={editingConfig.config?.['flush.interval.ms'] || ''} onChange={(e) => onConfigFieldChange('flush.interval.ms', e.target.value)} />
                  </Grid>
                </>
              )}

              {editingConfig.connectorClass?.includes('BigQuerySinkConnector') && (
                <>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Sanitize Topics")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['sanitizeTopics'] || 'true'}
                      onChange={(e) => onConfigFieldChange('sanitizeTopics', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Sanitize Field Names")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['sanitizeFieldNames'] || 'true'}
                      onChange={(e) => onConfigFieldChange('sanitizeFieldNames', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Auto Create Tables")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['autoCreateTables'] || 'true'}
                      onChange={(e) => onConfigFieldChange('autoCreateTables', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Allow New BigQuery Fields")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['allowNewBigQueryFields'] || 'true'}
                      onChange={(e) => onConfigFieldChange('allowNewBigQueryFields', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Upsert Enabled")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['upsertEnabled'] || 'true'}
                      onChange={(e) => onConfigFieldChange('upsertEnabled', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Delete Enabled")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['deleteEnabled'] || 'true'}
                      onChange={(e) => onConfigFieldChange('deleteEnabled', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t('Timestamp Field')}
                    </Typography>
                    <TextField
                      fullWidth
                      placeholder="e.g. timestamp"
                      value={editingConfig.config?.['transforms.ExtractTimestamp.timestamp.field'] || 'timestamp'}
                      onChange={(e) => onConfigFieldChange('transforms.ExtractTimestamp.timestamp.field', e.target.value)}
                    />
                  </Grid>
                </>
              )}

              {editingConfig.connectorClass?.includes('S3SinkConnector') && (
                <>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Format Class")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['format.class'] || 'io.confluent.connect.s3.format.json.JsonFormat'}
                      onChange={(e) => onConfigFieldChange('format.class', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="io.confluent.connect.s3.format.json.JsonFormat">JSON</option>
                      <option value="io.confluent.connect.s3.format.avro.AvroFormat">AVRO</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Flush Size")}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['flush.size'] || '10'}
                      onChange={(e) => onConfigFieldChange('flush.size', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Rotate Schedule Interval (ms)")}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['rotate.schedule.interval.ms'] || '10000'}
                      onChange={(e) => onConfigFieldChange('rotate.schedule.interval.ms', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Schema Compatibility")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['schema.compatibility'] || 'FULL'}
                      onChange={(e) => onConfigFieldChange('schema.compatibility', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="NONE">NONE</option>
                      <option value="BACKWARD">BACKWARD</option>
                      <option value="FORWARD">FORWARD</option>
                      <option value="FULL">FULL</option>
                    </TextField>
                  </Grid>
                </>
              )}

              {editingConfig.connectorClass?.includes('GcsSinkConnector') && (
                <>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("File Name Template")}
                    </Typography>
                    <TextField
                      fullWidth
                      value={editingConfig.config?.['file.name.template'] || '{{topic}}/{{partition}}/{{start_offset}}'}
                      onChange={(e) => onConfigFieldChange('file.name.template', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Compression Type")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['file.compression.type'] || 'none'}
                      onChange={(e) => onConfigFieldChange('file.compression.type', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="none">none</option>
                      <option value="gzip">gzip</option>
                      <option value="snappy">snappy</option>
                      <option value="zstd">zstd</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Max Records")}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['file.max.records'] || '3'}
                      onChange={(e) => onConfigFieldChange('file.max.records', e.target.value)}
                    />
                  </Grid>
                </>
              )}

              {editingConfig.connectorClass?.includes('HttpSinkConnector') && (
                <>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Batching Enabled")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['batching.enabled'] || 'false'}
                      onChange={(e) => onConfigFieldChange('batching.enabled', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Max Retries")}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['max.retries'] || '5'}
                      onChange={(e) => onConfigFieldChange('max.retries', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Retry Backoff (ms)")}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['retry.backoff.ms'] || '10000'}
                      onChange={(e) => onConfigFieldChange('retry.backoff.ms', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Periodic Executor Enabled")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['periodic.executor.enabled'] || 'false'}
                      onChange={(e) => onConfigFieldChange('periodic.executor.enabled', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Value Converter Schemas Enable")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['value.converter.schemas.enable'] || 'false'}
                      onChange={(e) => onConfigFieldChange('value.converter.schemas.enable', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                </>
              )}

              {editingConfig.connectorClass?.includes('IcebergSinkConnector') && (
                <>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Tables Auto Create Enabled")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['iceberg.tables.auto-create-enabled'] || 'true'}
                      onChange={(e) => onConfigFieldChange('iceberg.tables.auto-create-enabled', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Tables Evolve Schema Enabled")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['iceberg.tables.evolve-schema-enabled'] || 'true'}
                      onChange={(e) => onConfigFieldChange('iceberg.tables.evolve-schema-enabled', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("S3 Path Style Access")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['iceberg.catalog.s3.path-style-access'] || 'true'}
                      onChange={(e) => onConfigFieldChange('iceberg.catalog.s3.path-style-access', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Commit Interval (ms)")}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['iceberg.control.commit.interval-ms'] || '10000'}
                      onChange={(e) => onConfigFieldChange('iceberg.control.commit.interval-ms', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Commit Timeout (ms)")}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['iceberg.control.commit.timeout-ms'] || '30000'}
                      onChange={(e) => onConfigFieldChange('iceberg.control.commit.timeout-ms', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("IBM IAM Token Refresh (ms)")}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['iceberg.ibm.iam.token-refresh-ms'] || '3300000'}
                      onChange={(e) => onConfigFieldChange('iceberg.ibm.iam.token-refresh-ms', e.target.value)}
                    />
                  </Grid>
                </>
              )}

              {editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') && (
                <>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Debezium Snapshot Mode")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['debezium.snapshot.mode'] || 'initial'}
                      onChange={(e) => onConfigFieldChange('debezium.snapshot.mode', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="initial">initial</option>
                      <option value="initial_only">initial_only</option>
                      <option value="schema_only">schema_only</option>
                      <option value="schema_only_recovery">schema_only_recovery</option>
                      <option value="when_needed">when_needed</option>
                      <option value="never">never</option>
                      <option value="configuration_based">configuration_based</option>
                      <option value="custom">custom</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Debezium Slot Drop On Stop")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['debezium.slot.drop.on.stop'] || 'false'}
                      onChange={(e) => onConfigFieldChange('debezium.slot.drop.on.stop', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Stored Procedures Execution Delay (s)")}
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      value={editingConfig.config?.['stored.procedures.execution.delay.seconds'] || '5'}
                      onChange={(e) => onConfigFieldChange('stored.procedures.execution.delay.seconds', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Stored Procedures Delete Enabled")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['stored.procedures.delete.enabled'] || 'false'}
                      onChange={(e) => onConfigFieldChange('stored.procedures.delete.enabled', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Stored Procedures Delete Names")}
                    </Typography>
                    <TextField
                      fullWidth
                      value={editingConfig.config?.['stored.procedures.delete.names'] || ''}
                      onChange={(e) => onConfigFieldChange('stored.procedures.delete.names', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Stored Procedures Delete Fields")}
                    </Typography>
                    <TextField
                      fullWidth
                      value={editingConfig.config?.['stored.procedures.delete.fields'] || ''}
                      onChange={(e) => onConfigFieldChange('stored.procedures.delete.fields', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Confluent Custom Schema Registry Auto")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['confluent.custom.schema.registry.auto'] || 'true'}
                      onChange={(e) => onConfigFieldChange('confluent.custom.schema.registry.auto', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Key Converter Schemas Enable")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['key.converter.schemas.enable'] || 'false'}
                      onChange={(e) => onConfigFieldChange('key.converter.schemas.enable', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                      {t("Value Converter Schemas Enable")}
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={editingConfig.config?.['value.converter.schemas.enable'] || 'false'}
                      onChange={(e) => onConfigFieldChange('value.converter.schemas.enable', e.target.value)}
                      SelectProps={{ native: true }}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </TextField>
                  </Grid>
                </>
              )}
            </Grid>

            {editingConfig.connectorClass?.includes('GcsSinkConnector') && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                  {t("GCS Credentials JSON")}
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  minRows={16}
                  maxRows={28}
                  placeholder='{"type": "service_account", ...}'
                  value={editingConfig.config?.['gcs.credentials.json'] || ''}
                  onChange={(e) => onConfigFieldChange('gcs.credentials.json', e.target.value)}
                  InputProps={{
                    sx: {
                      fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                      fontSize: '0.8rem',
                      whiteSpace: 'pre',
                      bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1a1a2e' : '#f5f5f7',
                    }
                  }}
                />
              </Box>
            )}

            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>{t('Full Configuration (JSON)')}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('Review the configuration that will be sent to Kafka Connect. It updates automatically as you edit the fields above; edit it directly to add or override advanced properties before saving.')}
              </Typography>
              <TextField
                fullWidth
                multiline
                minRows={16}
                maxRows={40}
                value={configJsonText}
                onChange={(e) => onConfigJsonChange(e.target.value)}
                error={Boolean(configJsonError)}
                helperText={configJsonError}
                InputProps={{
                  sx: {
                    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                    fontSize: '0.8rem',
                    whiteSpace: 'pre',
                    bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1a1a2e' : '#f5f5f7',
                  }
                }}
              />
            </Box>
          </>
        ) : null}
      </DialogContent>
      <DialogActions sx={{ p: 2, bgcolor: '#f8f9fa' }}>
        <Button onClick={onClose} color="inherit">{t('Cancel')}</Button>
        <Button
          onClick={onUpdateConnector}
          variant="contained"
          color="primary"
          disabled={loadingConfig || !editingConfig || Boolean(configJsonError)}
        >
          {t('Update Configuration')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
