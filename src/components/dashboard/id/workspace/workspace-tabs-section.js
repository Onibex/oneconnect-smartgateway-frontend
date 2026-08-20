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
  Box,
  Typography,
  Card,
  CardContent,
  Tabs,
  Tab,
  Grid,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  CircularProgress,
  Button,
  Chip,
  Tooltip as MuiTooltip
} from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLink, faCopy, faServer, faPlug, faEye, faPen, faTrash, faSync } from '@fortawesome/free-solid-svg-icons';
import { CopyToClipboard } from "react-copy-to-clipboard";
import swal from "sweetalert2";
import { Scrollbar } from "../../../scrollbar";
import { connectorMapping } from '../../../../utils/connectorMapping';
import { AskSapViewDialog } from "./ask-sap-view-dialog";
import { KafkaConnectViewDialog } from "./kafka-connect-view-dialog";
import PropTypes from "prop-types";

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

export const WorkspaceTabsSection = ({
  t,
  linkTabValue,
  onTabChange,
  otelConfig,
  isLoadingOtelUrl,
  onDeleteOtel,
  askSapConfig,
  isLoadingAskSapUrl,
  onDeleteAskSap,
  kafkaConnectConfig,
  isLoadingKafkaConnect,
  myAPI,
  loadingApiWorkspace,
  connectors,
  loadingConnectors,
  getStatusColor,
  onViewConnector,
  onEditConnector,
  onDeleteConnector,
  onRestartConnector,
  onShowStatus,
  workspaceId,
  workspaceName,
  router
}) => {
  const [viewAskSapOpen, setViewAskSapOpen] = React.useState(false);
  const [viewKafkaConnectOpen, setViewKafkaConnectOpen] = React.useState(false);

  // SQL Server/PostgreSQL/Presto all share the same connector.class, so connectorMapping alone
  // can't tell them apart - use the lightweight persisted connectorVariant to resolve name/logo
  // without ever fetching the connector's full config just to render the list.
  const jdbcVisualConnectors = {
    'SQL Server': { name: 'SQL Server', logo: '/static/connectors/sqlserver.png' },
    'PostgreSQL': { name: 'PostgreSQL', logo: '/static/connectors/postgresql.png' },
    'Presto': { name: 'Presto', logo: '/static/connectors/presto.png' },
  };
  const getConnectorDisplay = (connector) => {
    if (connector.connectorClass === 'io.confluent.connect.jdbc.JdbcSinkConnector' && jdbcVisualConnectors[connector.connectorVariant]) {
      return jdbcVisualConnectors[connector.connectorVariant];
    }
    return connectorMapping[connector.connectorClass] || { name: 'Unknown', logo: null };
  };

  let currentTabIndex = 0;
  const sapLinkIndex = currentTabIndex++;
  const otelIndex = otelConfig ? currentTabIndex++ : -1;
  const askSapIndex = askSapConfig ? currentTabIndex++ : -1;
  const connectorsIndex = currentTabIndex++;
  
  return (
    <Card>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, pt: 2 }}>
        <Tabs value={linkTabValue} onChange={onTabChange} aria-label="workspace links">
          <Tab label={t("SAP Link")} id={`link-tab-${sapLinkIndex}`} aria-controls={`link-tabpanel-${sapLinkIndex}`} />
          {otelConfig && (
            <Tab label={t("Traceability")} id={`link-tab-${otelIndex}`} aria-controls={`link-tabpanel-${otelIndex}`} />
          )}
          {askSapConfig && (
            <Tab label={t("Ask Sap")} id={`link-tab-${askSapIndex}`} aria-controls={`link-tabpanel-${askSapIndex}`} />
          )}
          <Tab label={t("Connectors")} id={`link-tab-${connectorsIndex}`} aria-controls={`link-tabpanel-${connectorsIndex}`} />
        </Tabs>
      </Box>
      <CardContent>
        {/* --- TAB 0: SAP Link --- */}
        <CustomTabPanel value={linkTabValue} index={sapLinkIndex}>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            {t("Use the generated SAP Link end point below to receive data from SAP.")}
          </Typography>

          <Card
            component="div"
            sx={{
              backgroundColor: "#27273D",
              color: "#377CBA",
            }}
          >
            <Scrollbar sx={{ height: "100%", "& .simplebar-content": { height: "100%" } }}>
              <CardContent>
                {loadingApiWorkspace ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 1 }}>
                    <CircularProgress size={24} sx={{ color: "#5195c8" }} />
                  </Box>
                ) : (
                  <Grid container justifyContent="space-between" alignItems="center" spacing={2}>
                    <Grid item xs>
                      <Typography noWrap fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FontAwesomeIcon color="#5195c8" icon={faLink} />
                        <span>{myAPI}</span>
                      </Typography>
                    </Grid>
                    <Grid item>
                      <CopyToClipboard text={myAPI}>
                        <IconButton
                          sx={{ mt: -0.5, color: "#5195c8" }}
                          onClick={() =>
                            swal.fire({
                              title: t("Text copied"),
                              text: t("The text has been copied to the clipboard"),
                              icon: "success",
                              showConfirmButton: false,
                              timer: 1500,
                            })
                          }
                        >
                          <FontAwesomeIcon icon={faCopy} fontSize="large" />
                        </IconButton>
                      </CopyToClipboard>
                    </Grid>
                  </Grid>
                )}
              </CardContent>
            </Scrollbar>
          </Card>
        </CustomTabPanel>

        {/* --- TAB 1: Traceability (Optional) --- */}
        {otelConfig && (
          <CustomTabPanel value={linkTabValue} index={otelIndex}>
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                {t("Use the generated traceability deployment URL below for monitoring.")}
              </Typography>
              <Button
                variant="outlined"
                color="error"
                size="small"
                startIcon={<FontAwesomeIcon icon={faTrash} />}
                onClick={() => onDeleteOtel && onDeleteOtel(otelConfig)}
              >
                {t("Delete Traceability")}
              </Button>
            </Box>

            <Card
              component="div"
              sx={{
                backgroundColor: "#27273D",
                color: "#377CBA",
              }}
            >
              <Scrollbar sx={{ height: "100%", "& .simplebar-content": { height: "100%" } }}>
                <CardContent>
                  {isLoadingOtelUrl ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 1 }}>
                      <CircularProgress size={24} sx={{ color: "#5195c8" }} />
                    </Box>
                  ) : (
                    <Grid container justifyContent="space-between" alignItems="center" spacing={2}>
                      <Grid item xs>
                        <Typography noWrap fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <FontAwesomeIcon color="#5195c8" icon={faServer} />
                          <span>{otelConfig.url || "URL not available"}</span>
                        </Typography>
                      </Grid>
                      <Grid item>
                        <CopyToClipboard text={otelConfig.url}>
                          <IconButton
                            sx={{ mt: -0.5, color: "#5195c8" }}
                            onClick={() =>
                              swal.fire({
                                title: t("Text copied"),
                                text: t("Traceability URL copied to clipboard"),
                                icon: "success",
                                showConfirmButton: false,
                                timer: 1500,
                              })
                            }
                          >
                            <FontAwesomeIcon icon={faCopy} fontSize="large" />
                          </IconButton>
                        </CopyToClipboard>
                      </Grid>
                    </Grid>
                  )}
                </CardContent>
              </Scrollbar>
            </Card>
          </CustomTabPanel>
        )}

        {/* --- TAB: Ask Sap (Optional) --- */}
        {askSapConfig && (
          <CustomTabPanel value={linkTabValue} index={askSapIndex}>
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                {t("Use the generated URL below for Ask Sap integration.")}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  color="info"
                  size="small"
                  startIcon={<FontAwesomeIcon icon={faEye} />}
                  onClick={() => setViewAskSapOpen(true)}
                >
                  {t("View Config")}
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  startIcon={<FontAwesomeIcon icon={faTrash} />}
                  onClick={() => onDeleteAskSap && onDeleteAskSap(askSapConfig)}
                >
                  {t("Delete Ask Sap")}
                </Button>
              </Box>
            </Box>

            <Card
              component="div"
              sx={{
                backgroundColor: "#27273D",
                color: "#377CBA",
              }}
            >
              <Scrollbar sx={{ height: "100%", "& .simplebar-content": { height: "100%" } }}>
                <CardContent>
                  {isLoadingAskSapUrl ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 1 }}>
                      <CircularProgress size={24} sx={{ color: "#5195c8" }} />
                    </Box>
                  ) : (
                    <Grid container justifyContent="space-between" alignItems="center" spacing={2}>
                      <Grid item xs>
                        <Typography noWrap fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <FontAwesomeIcon color="#5195c8" icon={faServer} />
                          <span>{askSapConfig.url || "URL not available"}</span>
                        </Typography>
                      </Grid>
                      <Grid item>
                        <CopyToClipboard text={askSapConfig.url}>
                          <IconButton
                            sx={{ mt: -0.5, color: "#5195c8" }}
                            onClick={() =>
                              swal.fire({
                                title: t("Text copied"),
                                text: t("Ask Sap URL copied to clipboard"),
                                icon: "success",
                                showConfirmButton: false,
                                timer: 1500,
                              })
                            }
                          >
                            <FontAwesomeIcon icon={faCopy} fontSize="large" />
                          </IconButton>
                        </CopyToClipboard>
                      </Grid>
                    </Grid>
                  )}
                </CardContent>
              </Scrollbar>
            </Card>
          </CustomTabPanel>
        )}


        {/* --- TAB: Connectors --- */}
        <CustomTabPanel value={linkTabValue} index={connectorsIndex}>
          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              {kafkaConnectConfig
                ? t("Manage and monitor all connectors for this SAP Link.")
                : t("Configure Kafka Connect before creating connectors for this SAP Link.")}
            </Typography>
          </Box>

          {!kafkaConnectConfig && !isLoadingKafkaConnect && (
            <Box sx={{ mb: 2, p: 2, borderRadius: 2, bgcolor: 'warning.lightest', border: '1px solid', borderColor: 'warning.light' }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t("Kafka Connect must be configured first. Deploy Connect, then add connectors.")}
              </Typography>
              <Button
                variant="contained"
                size="small"
                onClick={() => router.push({
                  pathname: '/dashboard/id/add-kafka-connect',
                  query: { workspaceId, workspaceName }
                })}
              >
                + {t('Configure Kafka Connect')}
              </Button>
            </Box>
          )}

          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <Scrollbar>
              <Table sx={{ minWidth: 600 }}>
                <TableHead sx={{ backgroundColor: 'background.default' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>{t("CONNECTOR")}</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>{t("INSTANCE NAME")}</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>{t("STATUS")}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>{t("ACTIONS")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loadingConnectors ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                        <CircularProgress size={24} />
                      </TableCell>
                    </TableRow>
                  ) : connectors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                        <Box sx={{ py: 2, textAlign: 'center' }}>
                          <Typography color="textSecondary">{t('No connectors found')}</Typography>
                          {kafkaConnectConfig && (
                            <Button
                              variant="outlined"
                              size="small"
                              sx={{ mt: 2 }}
                              onClick={() => router.push({
                                pathname: '/dashboard/id/add-connector',
                                query: { workspaceId, workspaceName }
                              })}
                            >
                              + {t('Add Connector')}
                            </Button>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    connectors.map((connector) => {
                      const mapping = getConnectorDisplay(connector);
                      return (
                        <TableRow key={connector.id} hover>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              {mapping.logo ? (
                                <img
                                  src={mapping.logo}
                                  alt=""
                                  style={{ width: 28, height: 28, objectFit: 'contain' }}
                                  onError={(e) => { e.target.src = '/static/connectors/default.png'; }}
                                />
                              ) : (
                                <FontAwesomeIcon icon={faPlug} style={{ color: '#ccc', width: 20, height: 20 }} />
                              )}
                              <Typography variant="subtitle2">{mapping.name}</Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={500}>{connector.connectorName}</Typography>
                          </TableCell>
                          <TableCell>
                            <MuiTooltip title={t("Click to view detailed status")}>
                              <Chip
                                label={connector.status}
                                size="small"
                                color={getStatusColor(connector.status)}
                                onClick={onShowStatus ? () => onShowStatus(connector) : undefined}
                                sx={{
                                  fontWeight: 'bold',
                                  textTransform: 'uppercase',
                                  fontSize: '10px',
                                  cursor: onShowStatus ? 'pointer' : 'default',
                                  '&:hover': onShowStatus ? { opacity: 0.8 } : {}
                                }}
                              />
                            </MuiTooltip>
                          </TableCell>
                          <TableCell align="right">
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                              <MuiTooltip title={t("View Configuration")}>
                                <IconButton
                                  size="small"
                                  sx={{ color: 'primary.main' }}
                                  onClick={() => onViewConnector(connector)}
                                >
                                  <FontAwesomeIcon icon={faEye} size="xs" />
                                </IconButton>
                              </MuiTooltip>
                              <MuiTooltip title={t("Update Connector")}>
                                <IconButton
                                  size="small"
                                  sx={{ color: 'info.main' }}
                                  onClick={() => onEditConnector(connector)}
                                >
                                  <FontAwesomeIcon icon={faPen} size="xs" />
                                </IconButton>
                              </MuiTooltip>
                              <MuiTooltip title={t("Restart Connector")}>
                                <IconButton
                                  size="small"
                                  sx={{ color: 'warning.main' }}
                                  onClick={() => onRestartConnector && onRestartConnector(connector)}
                                >
                                  <FontAwesomeIcon icon={faSync} size="xs" />
                                </IconButton>
                              </MuiTooltip>
                              <MuiTooltip title={t("Delete Connector")}>
                                <IconButton
                                  size="small"
                                  sx={{ color: 'error.main' }}
                                  onClick={() => onDeleteConnector(connector)}
                                >
                                  <FontAwesomeIcon icon={faTrash} size="xs" />
                                </IconButton>
                              </MuiTooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </Scrollbar>
          </Card>
        </CustomTabPanel>
      </CardContent>

      <AskSapViewDialog
        open={viewAskSapOpen}
        onClose={() => setViewAskSapOpen(false)}
        config={askSapConfig}
        t={t}
      />

      <KafkaConnectViewDialog
        open={viewKafkaConnectOpen}
        onClose={() => setViewKafkaConnectOpen(false)}
        config={kafkaConnectConfig}
        t={t}
      />
    </Card>
  );
};
