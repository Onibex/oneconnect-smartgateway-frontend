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
  Grid,
  CircularProgress,
  Button,
  Card,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Tooltip as MuiTooltip,
  IconButton
} from "@mui/material";
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { DateRange } from "../date-range/date-range-metrics";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Scrollbar } from "../../../scrollbar";
import moment from "moment/moment";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus } from '@fortawesome/free-solid-svg-icons';

export const WorkspaceDashboardSection = ({
  t,
  onGoToLogs,
  onInitDateChange,
  onEndDateChange,
  loadingMetrics,
  onGraphChange,
  theme,
  requests,
  processedData,
  formatBytes,
  apiAvgLatency,
  apiErrorRate,
  graphTitle,
  loadingGraph,
  displayDateGraph,
  displayMetricGraph,
  formatAxisTick,
  dashboardTopicMetrics,
  onRowClick,
  workspaceId,
  workspaceName,
  kafkaConnectConfig,
  router
}) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Button
        variant="contained"
        endIcon={<ArrowForwardIcon />}
        onClick={onGoToLogs}
        sx={{ alignSelf: 'flex-start' }}
      >
        {t("Go to logs")}
      </Button>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', md: 'center' },
          gap: 2
        }}
      >
        <Typography variant="h5" fontWeight="600">
          {t("Dashboard")}
        </Typography>
        <DateRange
          initDateChange={onInitDateChange}
          endDateChange={onEndDateChange}
        />
      </Box>

      <Grid container spacing={3} sx={{ position: 'relative' }}>
        {loadingMetrics && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.5)',
              borderRadius: 1
            }}
          >
            <CircularProgress />
          </Box>
        )}
        <Grid item xs={12} sm={6} md={3} onClick={() => onGraphChange("requests")} sx={{ cursor: 'pointer' }}>
          <div className={theme === "dark" ? "card flex-row customCard2-dark" : "card flex-row customCard2-light"}>
            <img src="/static/metrics/developer.png" alt="Requests icon" />
            <div className="card-body">
              <p className={theme === "dark" ? "titulo-card-dark" : "titulo-card-light"}>{t("Requests")}</p>
              <p className={theme === "dark" ? "valor-card-dark" : "valor-card-light"}>{requests !== undefined ? requests : '...'}</p>
            </div>
          </div>
        </Grid>
        <Grid item xs={12} sm={6} md={3} onClick={() => onGraphChange("processedData")} sx={{ cursor: 'pointer' }}>
          <div className={theme === "dark" ? "card flex-row customCard2-dark" : "card flex-row customCard2-light"}>
            <img src="/static/metrics/dataBase.png" alt="Database icon" />
            <div className="card-body">
              <p className={theme === "dark" ? "titulo-card-dark" : "titulo-card-light"}>{t("Processed Data")}</p>
              <p className={theme === "dark" ? "valor-card-dark" : "valor-card-light"}>
                {processedData !== undefined ? formatBytes(processedData) : '...'}
              </p>
            </div>
          </div>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <div className={theme === "dark" ? "card flex-row customCard2-dark" : "card flex-row customCard2-light"}>
            <img src="/static/metrics/api.png" alt="API latency icon" />
            <div className="card-body">
              <p className={theme === "dark" ? "titulo-card-dark" : "titulo-card-light"}>{t("APIs Avg. Latency")}</p>
              <p className={theme === "dark" ? "valor-card-dark" : "valor-card-light"}>
                {apiAvgLatency !== undefined ? `${apiAvgLatency} ms` : '...'}
              </p>
            </div>
          </div>
        </Grid>
        <Grid item xs={12} sm={6} md={3} onClick={() => onGraphChange("apiErrorRate")} sx={{ cursor: 'pointer' }}>
          <div className={theme === "dark" ? "card flex-row customCard2-dark" : "card flex-row customCard2-light"}>
            <img src="/static/metrics/error.png" alt="API errors icon" />
            <div className="card-body">
              <p className={theme === "dark" ? "titulo-card-dark" : "titulo-card-light"}>{t("API Errors")}</p>
              <p className={theme === "dark" ? "valor-card-dark" : "valor-card-light"}>{apiErrorRate !== undefined ? apiErrorRate : '...'}</p>
            </div>
          </div>
        </Grid>
      </Grid>

      {/* --- GRÁFICO --- */}
      <Typography variant="h3" sx={{ mt: 3, mb: 2 }}>
        {graphTitle}
      </Typography>
      <Box sx={{ position: 'relative', width: '100%', height: 400 }}>
        {loadingGraph && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.3)',
              borderRadius: 1
            }}
          >
            <CircularProgress />
          </Box>
        )}
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={displayDateGraph.map((date, index) => ({ date, value: displayMetricGraph[index] }))}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis tickFormatter={formatAxisTick} />
            <Tooltip
              contentStyle={{
                color: "black"
              }}
            />
            <Legend />
            <Line name={t("Values")} type={"bump"} dataKey="value" stroke="#8884d8" activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </Box>

      <Box>
        <Typography variant="h4" fontWeight="600" sx={{ mb: 2 }}>
          {t("Your Topics")}
        </Typography>
        <Card>
          <Scrollbar>
            <Table>
              <TableHead>
                <TableRow height={"60px"}>
                  <TableCell align="left">{t("NAMES TOPICS")}</TableCell>
                  <TableCell align="left">{t("PROCESSED")}</TableCell>
                  <TableCell align="left">{t("ERRORS")}</TableCell>
                  <TableCell align="left">{t("LAST UPDATED")}</TableCell>
                  <TableCell align="right">{t("ACTIONS")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loadingMetrics ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                      <CircularProgress size={24} />
                    </TableCell>
                  </TableRow>
                ) : dashboardTopicMetrics.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                      <Typography color="textSecondary">{t('No topics found')}</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  dashboardTopicMetrics.map((metric) => {
                    return (
                      <TableRow
                        hover
                        height={"64px"}
                        key={metric.topicName}
                        onClick={(e) => {
                          if (e.target.closest('button')) return;
                          onRowClick(metric);
                        }}
                      >
                        <TableCell>
                          <Typography color="textSecondary" variant="subtitle2">
                            {metric.topicName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography color="textSecondary" variant="subtitle2">
                            {metric.processed}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography color="textSecondary" variant="subtitle2">
                            {metric.errors}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography color="textSecondary" variant="subtitle2">
                            {moment(metric.lastUpdate).format("DD/MM/YYYY HH:mm:ss")}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {!(metric.topicName.includes('RAWDATA') ||
                            metric.topicName.includes('PROCESSING_ERRORS') ||
                            metric.topicName.includes('OUTBOUND_ERRORS')) && (
                              <MuiTooltip title={kafkaConnectConfig ? t("Create connector from this topic") : t("Configure Kafka Connect before creating connectors")}>
                                <span>
                                <IconButton
                                  size="small"
                                  sx={{ color: 'primary.main' }}
                                  disabled={!kafkaConnectConfig}
                                  onClick={() => {
                                    router.push({
                                      pathname: '/dashboard/id/add-connector',
                                      query: {
                                        workspaceId: workspaceId,
                                        workspaceName: workspaceName,
                                        selectedTopic: metric.topicName
                                      }
                                    });
                                  }}
                                >
                                  <FontAwesomeIcon icon={faPlus} size="xs" />
                                </IconButton>
                                </span>
                              </MuiTooltip>
                            )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </Scrollbar>
        </Card>
      </Box>
    </Box>
  );
};
