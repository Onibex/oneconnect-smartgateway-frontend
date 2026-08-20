/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import {
  Typography,
  Box,
  CircularProgress
} from "@mui/material";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { useState, useCallback, useEffect } from "react";
import { useMounted } from "../../../hooks/use-mounted";
import toast from "react-hot-toast";
import axios from "axios";
import { gtm } from "../../../lib/gtm";
import { useRouter } from "next/router";
import moment from "moment/moment";
import { useSettings } from "../../../hooks/use-settings";
import { handleLogout } from "../../../functions/logout";
import { OCIdWorkspaceLogsErrors } from "./logs-errors/oc-id-workspace-logs-errors";
import swal from "sweetalert2";

// New Sub-components
import { WorkspaceHeader } from "./workspace/workspace-header";
import { WorkspaceTabsSection } from "./workspace/workspace-tabs-section";
import { WorkspaceDashboardSection } from "./workspace/workspace-dashboard-section";
import { ViewConnectorDialog } from "./workspace/connector-view-dialog";
import { UpdateConnectorDialog } from "./workspace/connector-edit-dialog";
import { ConnectorStatusDialog } from "./workspace/connector-status-dialog";


export const OCIdWorkspace = ({ isAdminView = false, onGoBack = null }) => {
  const { t } = useTranslation();
  const isMounted = useMounted();

  const [viewConnectorOpen, setViewConnectorOpen] = useState(false);
  const [editConnectorOpen, setEditConnectorOpen] = useState(false);
  const [connectorToAction, setConnectorToAction] = useState(null);

  // Status Dialog states
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusDetails, setStatusDetails] = useState(null);
  const [loadingStatusDetails, setLoadingStatusDetails] = useState(false);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'running': return 'success';
      case 'unassigned': return 'warning';
      case 'paused': return 'secondary';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  const role = typeof window !== 'undefined' ? sessionStorage.getItem("role") : null;
  const email = role !== "ROLE_ADMIN" ? (typeof window !== 'undefined' ? localStorage.getItem('email') : null) : (typeof window !== 'undefined' ? localStorage.getItem('customerEmail') : null);

  const router = useRouter();
  const query = router.query;
  const URL = query.workspaceId;
  const URLName = query.workspaceName;
  const isAdmin = isAdminView;
  const configPath = isAdmin
    ? '/dashboard/admin/workspace-configuration'
    : '/dashboard/configuration';

  const fetchConnectors = async (workspaceId) => {
    if (!email || !workspaceId) return;
    try {
      const url = `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connectors/workspace/${workspaceId}`;
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
      });

      const connectorsWithStatus = await Promise.all(response.data.map(async (conn) => {
        try {
          const statusUrl = `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connectors/${conn.connectorName}/status`;
          const statusRes = await axios.get(statusUrl, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
          });
          return { ...conn, status: statusRes.data.connector?.state || 'UNKNOWN' };
        } catch (e) {
          return { ...conn, status: 'UNKNOWN' };
        }
      }));

      setConnectors(connectorsWithStatus);
    } catch (error) {
      console.error("Error fetching connectors:", error);
    } finally {
      setLoadingConnectors(false);
    }
  };

  const handleDeleteConnector = (connector) => {
    swal.fire({
      title: t('Are you sure?'),
      text: t('You will not be able to recover this connector configuration!'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: t('Yes, delete it!'),
      cancelButtonText: t('No, keep it'),
      confirmButtonColor: '#d33',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connectors/${connector.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
          });
          toast.success(t('Connector deleted successfully'));
          fetchConnectors(URL);
        } catch (error) {
          console.error("Error deleting connector:", error);
          toast.error(t('Failed to delete connector: ') + (error.response?.data?.errors || error.message));
        }
      }
    });
  };

  const handleRestartConnector = (connector) => {
    swal.fire({
      title: t('Are you sure?'),
      text: t('Do you want to restart this connector?'),
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: t('Yes, restart it!'),
      cancelButtonText: t('No, cancel'),
      confirmButtonColor: '#e0a800',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.post(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connectors/${connector.id}/restart`, {}, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
          });
          toast.success(t('Connector restart initiated successfully'));
          setTimeout(() => fetchConnectors(URL), 2000);
        } catch (error) {
          console.error("Error restarting connector:", error);
          toast.error(t('Failed to restart connector: ') + (error.response?.data?.errors || error.message));
        }
      }
    });
  };

  const handleViewStatusDetails = async (connector) => {
    setConnectorToAction(connector);
    setStatusDialogOpen(true);
    setLoadingStatusDetails(true);
    setStatusDetails(null);
    try {
      const statusUrl = `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connectors/${connector.connectorName}/status`;
      const statusRes = await axios.get(statusUrl, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
      });
      setStatusDetails(statusRes.data);
    } catch (e) {
      console.error("Error fetching connector status details:", e);
      setStatusDetails({ error: e.response?.data?.errors || e.message || 'Failed to fetch status details' });
    } finally {
      setLoadingStatusDetails(false);
    }
  };

  const getValues = (settings) => ({
    theme: settings.theme,
  });
  const [theme, setTheme] = useState("");
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));

  useEffect(() => {
    setValues(getValues(settings));
  }, [settings]);

  const [workspaceById, setWorkspaceById] = useState([]);
  const [requests, setRequests] = useState();
  const [processedData, setProcessedData] = useState();
  const [apiAvgLatency, setApiAvgLatency] = useState();
  const [apiErrorRate, setApiErrorRate] = useState();
  const [dashboardTopicMetrics, setDashboardTopicMetrics] = useState([]);
  const [connectors, setConnectors] = useState([]);
  const [loadingConnectors, setLoadingConnectors] = useState(true);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [loadingGraph, setLoadingGraph] = useState(false);
  const [kafkaSecrets, setKafkaSecrets] = useState([]);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [editingConfig, setEditingConfig] = useState(null);
  const [dashboardConnectorsMetrics, setDashboardConnectorsMetrics] = useState([]);
  const [metricsDashboard, setMetricsDashboard] = useState("topics");
  const clearAllIntervals = () => {
    var aWorkspaceIntervals = sessionStorage.getItem("WorkspaceIntervals");
    var aIntervals = new Array();
    if (aWorkspaceIntervals != "" && aWorkspaceIntervals) {
      aIntervals = (aWorkspaceIntervals || "").split(",");
    }
    for (const key00 in aIntervals) {
      const _oElement00 = aIntervals[key00];
      clearInterval(_oElement00);
    }
    sessionStorage.setItem("WorkspaceIntervals", []);
    return true;
  };

  const [apiWorkspace, setApiWorkspace] = useState();
  const [loadingApiWorkspace, setLoadingApiWorkspace] = useState(true);
  const myAPI = apiWorkspace;

  const config = {
    headers: { Authorization: `Bearer ${localStorage.getItem("token_oc")}` },
  };

  useEffect(() => {
    const handleRouteChange = (url) => {
      if (url.includes("/dashboard/id?workspaceId")) {
        setDashboardType("topics");
      }
    };

    router.events.on('routeChangeComplete', handleRouteChange);

    return () => {
      router.events.off('routeChangeComplete', handleRouteChange);
    };
  }, [router.events]);

  const handleButtonClick = (metric) => {
    setMetricsDashboard(metric);
  };

  const buttonStyles = (isActive) => ({
    backgroundColor: isActive ? 'primary.main' : 'grey.300',
    color: isActive ? 'white' : 'black',
    borderColor: isActive ? 'primary.dark' : 'grey.500',
    '&:hover': {
      backgroundColor: isActive ? 'primary.light' : 'grey.400',
    }
  });

  const getApiWorkspace = useCallback(
    async (URL) => {
      setLoadingApiWorkspace(true);
      axios
        .get(
          `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/workspace/${URL}/uri`,
          config
        )
        .then(async (response) => {
          setApiWorkspace(response.data);
        })
        .catch((error) => {
          if (error.response.status == 401) {
            toast(t("Token has expired. Please log in again"), {
              icon: "⌛",
              duration: 10000,
            });
            handleLogout();
            router.push("/");
          } else {
            toast.error(t("An error occurred: ") + error);
          }
        })
        .finally(() => {
          setLoadingApiWorkspace(false);
        });
    },
    [isMounted, URL]
  );

  useEffect(() => {
    const fetchSecrets = async () => {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-secrets?companyEmail=${email}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
        });
        setKafkaSecrets(response.data);
      } catch (error) {
        console.error("Error fetching kafka secrets:", error);
      }
    };
    if (email) fetchSecrets();
  }, [email]);

  const fetchConnectorDetail = async (connectorId) => {
    try {
      setLoadingConfig(true);
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connectors/${connectorId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
      });
      const connectorData = response.data;
      // Ensure config exists and pre-populate with top-level fields for the form
      if (!connectorData.config) {
        connectorData.config = {};
      }
      if (connectorData.tasksMax) connectorData.config['tasks.max'] = connectorData.tasksMax;
      if (connectorData.topicsRegex) connectorData.config['topics.regex'] = connectorData.topicsRegex;
      if (connectorData.topics) connectorData.config['topics'] = connectorData.topics;

      setEditingConfig(connectorData);
      setLoadingConfig(false);
    } catch (error) {
      console.error("Error fetching connector details:", error);
      toast.error(t("Failed to load connector configuration"));
      setLoadingConfig(false);
      setEditConnectorOpen(false);
    }
  };

  const buildConnectorConfigFromEditingConfig = (editingConfig) => {
      const isHana = editingConfig.connectorClass?.includes('Hana');
      const isDataLake = editingConfig.connectorClass?.includes('DataLakeSinkConnector');
      const isKusto = editingConfig.connectorClass?.includes('KustoSinkConnector');
      const isBigQuery = editingConfig.connectorClass?.includes('BigQuerySinkConnector');
      const isS3 = editingConfig.connectorClass?.includes('S3SinkConnector');
      const isGcs = editingConfig.connectorClass?.includes('GcsSinkConnector');
      const isHttp = editingConfig.connectorClass?.includes('HttpSinkConnector');
      const isIceberg = editingConfig.connectorClass?.includes('IcebergSinkConnector');
      const isPgSp = editingConfig.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector');
      // Presto shares the same connector.class as SQL Server/PostgreSQL, so it's told apart by its dialect.name
      const isPresto = editingConfig.connectorClass === 'io.confluent.connect.jdbc.JdbcSinkConnector' && editingConfig.config?.['dialect.name'] === 'PrestoDatabaseDialect';

      const config = {
        "name": editingConfig.connectorName,
        "connector.class": editingConfig.connectorClass,
        "tasks.max": editingConfig.config?.['tasks.max'] || '1',
      };

      if (!isKusto && !isBigQuery && !isS3 && !isGcs && !isHttp && !isIceberg && !isPgSp) {
        config["onibex.license"] = editingConfig.config?.['onibex.license'];
        config["delete.enabled"] = editingConfig.config?.['delete.enabled'] || 'true';
        config["insert.mode"] = editingConfig.config?.['insert.mode'] || 'UPSERT';
        config["auto.create"] = editingConfig.config?.['auto.create'] || 'true';
        config["auto.evolve"] = editingConfig.config?.['auto.evolve'] || 'true';
        config["pk.mode"] = editingConfig.config?.['pk.mode'] || 'record_key';
        config["table.name.format"] = "${topic}";
        config["value.converter"] = "io.confluent.connect.avro.AvroConverter";
        config["key.converter"] = "io.confluent.connect.avro.AvroConverter";
      }

      // Topics handling
      const topicsKey = isPgSp ? 'kafka.topic' : 'topics';
      const topicsRegexKey = isPgSp ? 'kafka.topic.regex' : 'topics.regex';
      if (editingConfig.config?.[topicsKey]) {
        config[topicsKey] = editingConfig.config[topicsKey];
      } else if (!isKusto && editingConfig.config?.[topicsRegexKey]) {
        config[topicsRegexKey] = editingConfig.config[topicsRegexKey];
      }

      if (isKusto) {
        config["key.converter"] = "io.confluent.connect.avro.AvroConverter";
        config["value.converter"] = "io.confluent.connect.avro.AvroConverter";
        config["kusto.ingestion.url"] = editingConfig.config?.['kusto.ingestion.url'];
        config["kusto.query.url"] = editingConfig.config?.['kusto.query.url'];
        config["aad.auth.appkey"] = editingConfig.config?.['aad.auth.appkey'];
        config["aad.auth.appid"] = editingConfig.config?.['aad.auth.appid'];
        config["aad.auth.authority"] = editingConfig.config?.['aad.auth.authority'];
        config["kusto.tables.topics.mapping"] = editingConfig.config?.['kusto.tables.topics.mapping'];
        config["flush.size.bytes"] = editingConfig.config?.['flush.size.bytes'];
        config["flush.interval.ms"] = editingConfig.config?.['flush.interval.ms'];
      } else if (isBigQuery) {
        config["key.converter"] = "io.confluent.connect.avro.AvroConverter";
        config["value.converter"] = "io.confluent.connect.avro.AvroConverter";
        config["transforms"] = "ExtractTimestamp";
        config["transforms.ExtractTimestamp.type"] = "org.apache.kafka.connect.transforms.InsertField$Value";
        config["transforms.ExtractTimestamp.timestamp.field"] = editingConfig.config?.['transforms.ExtractTimestamp.timestamp.field'] || "timestamp";
        config["project"] = editingConfig.config?.['project'];
        config["defaultDataset"] = editingConfig.config?.['defaultDataset'];
        config["schemaRetriever"] = "com.wepay.kafka.connect.bigquery.retrieve.IdentitySchemaRetriever";
        config["keyfile"] = editingConfig.config?.['keyfile'];
        config["sanitizeTopics"] = editingConfig.config?.['sanitizeTopics'] || 'true';
        config["sanitizeFieldNames"] = editingConfig.config?.['sanitizeFieldNames'] || 'true';
        config["kafkaKeyFieldName"] = editingConfig.config?.['kafkaKeyFieldName'];
        config["autoCreateTables"] = editingConfig.config?.['autoCreateTables'] || 'true';
        config["allowNewBigQueryFields"] = editingConfig.config?.['allowNewBigQueryFields'] || 'true';
        config["upsertEnabled"] = editingConfig.config?.['upsertEnabled'] || 'true';
        config["deleteEnabled"] = editingConfig.config?.['deleteEnabled'] || 'true';
        if (editingConfig.config?.['datasets']) {
          config["datasets"] = editingConfig.config['datasets'];
        }
      } else if (isS3) {
        config["key.converter"] = "io.confluent.connect.avro.AvroConverter";
        config["value.converter"] = "io.confluent.connect.avro.AvroConverter";
        config["format.class"] = editingConfig.config?.['format.class'] || 'io.confluent.connect.s3.format.json.JsonFormat';
        config["flush.size"] = editingConfig.config?.['flush.size'] || '10';
        config["rotate.schedule.interval.ms"] = editingConfig.config?.['rotate.schedule.interval.ms'] || '10000';
        config["schema.compatibility"] = editingConfig.config?.['schema.compatibility'] || 'FULL';
        config["s3.bucket.name"] = editingConfig.config?.['s3.bucket.name'];
        config["s3.region"] = editingConfig.config?.['s3.region'];
        config["aws.access.key.id"] = editingConfig.config?.['aws.access.key.id'];
        config["aws.secret.access.key"] = editingConfig.config?.['aws.secret.access.key'];
        config["storage.class"] = "io.confluent.connect.s3.storage.S3Storage";
        config["partitioner.class"] = "io.confluent.connect.storage.partitioner.DefaultPartitioner";
        config["timezone"] = "UTC";
      } else if (isGcs) {
        config["key.converter"] = "io.confluent.connect.avro.AvroConverter";
        config["value.converter"] = "io.confluent.connect.avro.AvroConverter";
        config["gcs.credentials.json"] = editingConfig.config?.['gcs.credentials.json'];
        config["gcs.bucket.name"] = editingConfig.config?.['gcs.bucket.name'];
        config["file.name.template"] = editingConfig.config?.['file.name.template'] || '{{topic}}/{{partition}}/{{start_offset}}';
        config["file.compression.type"] = editingConfig.config?.['file.compression.type'] || 'none';
        config["file.max.records"] = editingConfig.config?.['file.max.records'] || '3';
        config["format.output.type"] = "jsonl";
      } else if (isHttp) {
        config["key.converter"] = "org.apache.kafka.connect.storage.StringConverter";
        config["value.converter"] = "org.apache.kafka.connect.json.JsonConverter";
        config["transforms"] = "wrapPayload";
        config["errors.tolerance"] = "all";
        config["errors.log.enable"] = "true";
        config["errors.log.include.messages"] = "true";
        config["errors.deadletterqueue.topic.name"] = editingConfig.config?.['errors.deadletterqueue.topic.name'] || 'ask-merge-errors';
        config["errors.deadletterqueue.topic.replication.factor"] = "1";
        config["errors.deadletterqueue.context.headers.enable"] = "true";
        config["transforms.wrapPayload.type"] = "org.apache.kafka.connect.transforms.HoistField$Value";
        config["transforms.wrapPayload.field"] = editingConfig.config?.['transforms.wrapPayload.field'] || 'payload';
        config["http.url"] = editingConfig.config?.['http.url'];
        config["http.authorization.type"] = editingConfig.config?.['http.authorization.type'] || 'oauth2';
        config["http.headers.content.type"] = "application/json";
        config["oauth2.access.token.url"] = editingConfig.config?.['oauth2.access.token.url'];
        config["oauth2.client.id"] = editingConfig.config?.['oauth2.client.id'];
        config["oauth2.client.secret"] = editingConfig.config?.['oauth2.client.secret'];
        config["oauth2.client.scope"] = editingConfig.config?.['oauth2.client.scope'] || 'openid';
        config["batching.enabled"] = editingConfig.config?.['batching.enabled'] || 'false';
        config["max.retries"] = editingConfig.config?.['max.retries'] || '5';
        config["retry.backoff.ms"] = editingConfig.config?.['retry.backoff.ms'] || '10000';
        config["periodic.executor.enabled"] = editingConfig.config?.['periodic.executor.enabled'] || 'false';
        config["value.converter.schemas.enable"] = editingConfig.config?.['value.converter.schemas.enable'] || 'false';
      } else if (isIceberg) {
        config["key.converter"] = "io.confluent.connect.avro.AvroConverter";
        config["value.converter"] = "io.confluent.connect.avro.AvroConverter";
        config["iceberg.tables"] = editingConfig.config?.['iceberg.tables'];
        config["iceberg.tables.auto-create-enabled"] = editingConfig.config?.['iceberg.tables.auto-create-enabled'] || 'true';
        config["iceberg.tables.evolve-schema-enabled"] = editingConfig.config?.['iceberg.tables.evolve-schema-enabled'] || 'true';
        config["iceberg.control.commit.interval-ms"] = editingConfig.config?.['iceberg.control.commit.interval-ms'] || '10000';
        config["iceberg.control.commit.timeout-ms"] = editingConfig.config?.['iceberg.control.commit.timeout-ms'] || '30000';
        config["iceberg.ibm.iam.api-key"] = editingConfig.config?.['iceberg.ibm.iam.api-key'];
        config["iceberg.ibm.iam.token-refresh-ms"] = editingConfig.config?.['iceberg.ibm.iam.token-refresh-ms'] || '3300000';
        config["iceberg.catalog.catalog"] = editingConfig.config?.['iceberg.catalog.catalog'];
        config["iceberg.catalog.s3.endpoint"] = editingConfig.config?.['iceberg.catalog.s3.endpoint'];
        config["iceberg.catalog.client.region"] = editingConfig.config?.['iceberg.catalog.client.region'];
        config["iceberg.catalog.header.AccountId"] = editingConfig.config?.['iceberg.catalog.header.AccountId'];
        config["iceberg.catalog.s3.access-key-id"] = editingConfig.config?.['iceberg.catalog.s3.access-key-id'];
        config["iceberg.catalog.s3.secret-access-key"] = editingConfig.config?.['iceberg.catalog.s3.secret-access-key'];
        config["iceberg.catalog.uri"] = editingConfig.config?.['iceberg.catalog.uri'];
        config["iceberg.catalog.warehouse"] = editingConfig.config?.['iceberg.catalog.warehouse'];
        config["iceberg.catalog.type"] = editingConfig.config?.['iceberg.catalog.type'] || 'rest';
        config["iceberg.catalog.s3.path-style-access"] = editingConfig.config?.['iceberg.catalog.s3.path-style-access'] || 'true';
      } else if (isPgSp) {
        config["key.converter"] = "io.confluent.connect.json.JsonSchemaConverter";
        config["value.converter"] = "io.confluent.connect.json.JsonSchemaConverter";
        config["db.hostname"] = editingConfig.config?.['db.hostname'];
        config["db.port"] = editingConfig.config?.['db.port'];
        config["db.database"] = editingConfig.config?.['db.database'];
        config["db.username"] = editingConfig.config?.['db.username'];
        config["db.password"] = editingConfig.config?.['db.password'];
        config["db.ssl.mode"] = editingConfig.config?.['db.ssl.mode'] || 'prefer';
        config["debezium.server.name"] = editingConfig.config?.['debezium.server.name'];
        config["debezium.server.id"] = editingConfig.config?.['debezium.server.id'] || '1';
        config["debezium.plugin.name"] = editingConfig.config?.['debezium.plugin.name'] || 'pgoutput';
        config["debezium.slot.name"] = editingConfig.config?.['debezium.slot.name'];
        config["debezium.slot.drop.on.stop"] = editingConfig.config?.['debezium.slot.drop.on.stop'] || 'false';
        config["debezium.schema.include.list"] = editingConfig.config?.['debezium.schema.include.list'] || 'public';
        config["debezium.table.include.list"] = editingConfig.config?.['debezium.table.include.list'];
        config["debezium.snapshot.mode"] = editingConfig.config?.['debezium.snapshot.mode'] || 'initial';
        config["stored.procedures.names"] = editingConfig.config?.['stored.procedures.names'];
        config["stored.procedures.execution.delay.seconds"] = editingConfig.config?.['stored.procedures.execution.delay.seconds'] || '5';
        config["stored.procedures.delete.enabled"] = editingConfig.config?.['stored.procedures.delete.enabled'] || 'false';
        config["stored.procedures.delete.names"] = editingConfig.config?.['stored.procedures.delete.names'] || '';
        config["stored.procedures.delete.fields"] = editingConfig.config?.['stored.procedures.delete.fields'] || '';
        config["confluent.custom.schema.registry.auto"] = editingConfig.config?.['confluent.custom.schema.registry.auto'] || 'true';
        config["key.converter.schemas.enable"] = editingConfig.config?.['key.converter.schemas.enable'] || 'false';
        config["value.converter.schemas.enable"] = editingConfig.config?.['value.converter.schemas.enable'] || 'false';
      }

      if (isHana) {
        config["dialect.name"] = "SapHanaDatabaseDialect";
        config["transforms"] = "ExtractTimestamp";
        config["transforms.ExtractTimestamp.type"] = "org.apache.kafka.connect.transforms.InsertField$Value";
        config["transforms.ExtractTimestamp.timestamp.field"] = editingConfig.config?.['transforms.ExtractTimestamp.timestamp.field'] || "event_ts";
        config["batch.size"] = editingConfig.config?.['batch.size'] || '100';
        config["offset.flush.interval.ms"] = editingConfig.config?.['offset.flush.interval.ms'] || '500';
        config["auto.offset.reset"] = editingConfig.config?.['auto.offset.reset'] || 'latest';
      }

      if (isDataLake) {
        config["pk.fields"] = editingConfig.config?.['pk.fields'] || "";
        config["transforms"] = "ExtractTimestamp";
        config["transforms.ExtractTimestamp.type"] = "org.apache.kafka.connect.transforms.InsertField$Value";
        config["transforms.ExtractTimestamp.timestamp.field"] = editingConfig.config?.['transforms.ExtractTimestamp.timestamp.field'] || "event_ts";
      }

      if (isPresto) {
        config["dialect.name"] = "PrestoDatabaseDialect";
        config["transforms"] = "ExtractTimestamp";
        config["transforms.ExtractTimestamp.type"] = "org.apache.kafka.connect.transforms.InsertField$Value";
        config["transforms.ExtractTimestamp.timestamp.field"] = editingConfig.config?.['transforms.ExtractTimestamp.timestamp.field'] || "event_ts";
        config["consumer.override.max.poll.records"] = editingConfig.config?.['consumer.override.max.poll.records'] || "5";
        config["consumer.override.max.poll.interval.ms"] = editingConfig.config?.['consumer.override.max.poll.interval.ms'] || "3600000";
        config["batch.size"] = editingConfig.config?.['batch.size'] || "5";
      }

      if (!isKusto && !isBigQuery && !isS3 && !isGcs && !isHttp && !isIceberg && !isPgSp) {
        if (!isPresto) {
          config["connection.idleTimeout"] = editingConfig.config?.['connection.idleTimeout'] || '30000';
          config["connection.timeout"] = editingConfig.config?.['connection.timeout'] || '10000';
        }

        // Connection fields - Filtered by connector type
        Object.keys(editingConfig.config || {}).forEach(key => {
          if (key.startsWith('connection.')) {
            const val = editingConfig.config[key];
            if (val !== undefined && val !== null) {
              const innerKey = key.replace('connection.', '');
              let isRelevant = true;
              if (isHana) {
                const hanaKeys = ['url', 'user', 'password', 'idleTimeout', 'timeout'];
                if (!hanaKeys.includes(innerKey)) isRelevant = false;
              } else if (isDataLake) {
                const dataLakeKeys = ['host_name', 'Auth_AccessToken', 'ConnCatalog', 'ConnSchema', 'httpPath', 'idleTimeout', 'timeout'];
                if (!dataLakeKeys.includes(innerKey)) isRelevant = false;
              } else if (isPresto) {
                const prestoKeys = ['url', 'user', 'password'];
                if (!prestoKeys.includes(innerKey)) isRelevant = false;
              } else {
                const jdbcKeys = ['url', 'user', 'password', 'maximumPoolSize', 'idleTimeout', 'timeout'];
                if (!jdbcKeys.includes(innerKey)) isRelevant = false;
              }

              if (isRelevant) {
                config[key] = val;
              }
            }
          }
        });
      }

      return config;
  };

  const [editConfigJsonText, setEditConfigJsonText] = useState('');
  const [editConfigJsonError, setEditConfigJsonError] = useState('');

  const handleEditConfigJsonChange = (text) => {
    setEditConfigJsonText(text);
    try {
      JSON.parse(text);
      setEditConfigJsonError('');
    } catch (error) {
      setEditConfigJsonError(t('Invalid JSON: ') + error.message);
    }
  };

  // Keep the JSON preview always in sync with the form fields - it only stops tracking a
  // given field once the user starts typing directly in the JSON box for that field.
  useEffect(() => {
    if (editConnectorOpen && editingConfig) {
      const generated = buildConnectorConfigFromEditingConfig(editingConfig);
      setEditConfigJsonText(JSON.stringify(generated, null, 2));
      setEditConfigJsonError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingConfig, editConnectorOpen]);

  const handleCloseEditDialog = () => {
    setEditConnectorOpen(false);
  };

  const handleUpdateConnector = async () => {
    try {
      let config;
      try {
        config = JSON.parse(editConfigJsonText);
      } catch (error) {
        toast.error(t('The JSON configuration is not valid. Please fix it before continuing.'));
        return;
      }

      const payload = {
        connectorName: editingConfig.connectorName,
        workspaceId: editingConfig.workspaceId,
        kafkaSecretId: editingConfig.kafkaSecretId,
        connectorVariant: editingConfig.connectorVariant,
        config: config
      };

      await axios.put(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connectors/${editingConfig.id}`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
      });

      toast.success(t('Connector updated successfully!'));
      handleCloseEditDialog();
      fetchConnectors(URL);
    } catch (error) {
      console.error("Error updating connector:", error);
      toast.error(t('Failed to update connector: ') + (error.response?.data?.errors || error.message));
    }
  };

  const handleConfigFieldChange = (key, value) => {
    setEditingConfig(prev => {
      const newConfig = { ...prev.config, [key]: value };

      // Mutual exclusivity for topics and topics.regex
      if (key === 'topics' && value) {
        newConfig['topics.regex'] = '';
      } else if (key === 'topics.regex' && value) {
        newConfig['topics'] = '';
      }

      return {
        ...prev,
        config: newConfig
      };
    });
  };


  const [graph, setGraph] = useState("requests");
  const [graphTitle, setGraphTitle] = useState('');
  const [displayMetricGraph, setDisplayMetricGraph] = useState([]);
  const [displayDateGraph, setDisplayDateGraph] = useState([]);
  const [topicInfo, setTopicInfo] = useState({});
  const [initDate, setInitDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleInitDateChange = (date) => {
    setInitDate(date);
  };

  const handleEndDateChange = (date) => {
    setEndDate(date);
  };

  const handleGraphChange = (graph) => {
    setGraph(graph);

  }

  const handleRowClick = (metric) => {
    setTopicInfo(metric);

  };
  const getSummarizedMetrics = (id, initDate, endDate) => {
    axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_ID_PATH_API_BASE}/controller/workspaceIdAndDate/${id}?initDate=${initDate}&endDate=${endDate}`,
      config)
      .then((response) => {
        setRequests(response.data.requests);
        setProcessedData(response.data.processedData);
        setApiErrorRate(response.data.apiErrorRate);
      }).catch((error) => {
        if (error.response && (error.response.status === 404 || error.response.status === 500)) {
          setRequests(0);
          setProcessedData(0);
          setApiErrorRate(0);
        } else {
          console.error("An error has ocurred:", error);
        }
      }).finally(() => {
        setLoadingMetrics(false);
      })
  }


  const getMetricsToGraph = async (graph, id, initDate, endDate) => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_ID_PATH_API_BASE}/controller/workspaceIdAndDateEveryOne/${id}?initDate=${initDate}&endDate=${endDate}`, config);

      const metricsData = response.data.dashboardMetrics;

      const metricValues = metricsData.map(metric => metric[graph] || 0);
      setDisplayMetricGraph(metricValues);

      const dateValues = [];

      const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"];

      for (const data of metricsData) {

        const date = new Date(data.lastUpdateTs);

        const formattedDate = `${date.getDate()} ${monthNames[date.getMonth()]}`;

        dateValues.push(formattedDate);
      }


      setDisplayDateGraph(dateValues);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingGraph(false);
    }
  };

  const formatAxisTick = (value) => {
    if (graph === "processedData") {
      return formatBytes(value, 0);
    } else {
      return value;
    }
  };
  const graphTopicInfo = async (id, topicName, initDate, endDate) => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_ID_PATH_API_BASE}/controller/workspaceIdAndTopicNameDateEveryOne/${id}?topicName=${topicName}&initDate=${initDate}&endDate=${endDate}`, config);

      const topicsData = response.data.dashboardTopicMetricsRows;

      const rowsIngestedValues = topicsData.map(metric => metric["processed"] || 0);
      setDisplayMetricGraph(rowsIngestedValues);

      const dateValues = [];

      const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"];

      for (const data of topicsData) {

        const date = new Date(data.lastUpdate);

        const formattedDate = `${date.getDate()} ${monthNames[date.getMonth()]}`;

        dateValues.push(formattedDate);
      }


      setDisplayDateGraph(dateValues);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingGraph(false);
    }
  };

  const getTopicsByDateRange = (URL, initDate, endDate) => {
    axios
      .get(
        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_ID_PATH_API_BASE}/controller/workspaceIdAndDateSummary/${URL}?initDate=${initDate}&endDate=${endDate}`,
        config
      )
      .then(async (response) => {
        setDashboardTopicMetrics(response.data.dashboardTopicMetrics || []);
      })
      .catch((error) => {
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
      .finally(() => {
        setLoadingMetrics(false);
      });
  };


  const getWorkspaceById = useCallback(
    async (URL) => {
      axios
        .get(
          `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_ID_PATH_API_BASE}/controller/workspaceId/${URL}`,
          config
        )
        .then(async (response) => {
          setApiAvgLatency(response.data.apiAvgLatency);
        })
        .catch((error) => {
          if (error.response.status == 401) {
            toast(t("Token has expired. Please log in again"), {
              icon: "⌛",
              duration: 10000,
            });
            handleLogout();
            router.push("/");
          } else {
            toast.error(t("An error occurred: ") + error);
          }
        });
    },
    [isMounted, URL]
  );

  const [linkTabValue, setLinkTabValue] = useState(0);
  const handleLinkTabChange = (event, newValue) => {
    setLinkTabValue(newValue);
  };
  const metadataLink = "https://api-placeholder.com/metadata";
  const [isMetadataConfigured, setIsMetadataConfigured] = useState(false); // Placeholder

  // mockConnectors removed for real API data

  const [addMenuAnchorEl, setAddMenuAnchorEl] = useState(null);
  const openAddMenu = Boolean(addMenuAnchorEl);
  const handleAddMenuClick = (event) => {
    setAddMenuAnchorEl(event.currentTarget);
  };
  const handleAddMenuClose = () => {
    setAddMenuAnchorEl(null);
  };

  const [value, setValue] = useState(0);

  // const handleChange = (event, newValue) => {
  //   setValue(newValue);
  // };

  // Effect to reset state only when the workspace changes
  useEffect(() => {
    if (!URL) return;
    setConnectors([]);
    setLoadingConnectors(true);
    setLoadingMetrics(true);
    setApiWorkspace(undefined);
    setLoadingApiWorkspace(true);
    setApiAvgLatency(undefined);
    setRequests(undefined);
    setProcessedData(undefined);
    setApiErrorRate(undefined);
    setDashboardTopicMetrics([]);

    getApiWorkspace(URL);
    fetchConnectors(URL);
    getWorkspaceById(URL);
  }, [URL]);

  // Poll connector statuses periodically so they stay up to date without a page reload
  useEffect(() => {
    if (!URL) return;

    const connectorsInterval = setInterval(() => {
      fetchConnectors(URL);
    }, 10000);

    return () => clearInterval(connectorsInterval);
  }, [URL, email]);

  useEffect(() => {
    gtm.push({ event: "page_view" });
    clearAllIntervals();

    const dateFormat = /\d{4}-\d{2}-\d{2}$/;
    if (dateFormat.test(initDate) && dateFormat.test(endDate)) {
      getSummarizedMetrics(URL, initDate, endDate);
      getTopicsByDateRange(URL, initDate, endDate);

      if (topicInfo.topicName !== undefined && graph == "processed") {
        graphTopicInfo(URL, topicInfo.topicName, initDate, endDate)
      } else {
        getMetricsToGraph(graph, URL, initDate, endDate);
      }

      const interval = setInterval(() => {
        getSummarizedMetrics(URL, initDate, endDate);
        getTopicsByDateRange(URL, initDate, endDate);

        if (topicInfo.topicName !== undefined && graph === "processed") {
          graphTopicInfo(URL, topicInfo.topicName, initDate, endDate);
        } else {
          getMetricsToGraph(graph, URL, initDate, endDate);
        }
      }, 10000);

      const aIntervals = [];
      aIntervals.push(interval);
      sessionStorage.setItem("WorkspaceIntervals", aIntervals.toString());
    }

    return () => {
      // Cleanup logic here
    };
  }, [URL, initDate, endDate, graph, topicInfo]);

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


  const [dashboardType, setDashboardType] = useState("topics");

  const changeDashboardType = () => {
    if (dashboardType == "logs") {
      setDashboardType("topics");
    }
  };

  useEffect(() => {
    if (graph == 'requests') {
      setGraphTitle('Requests')
    } else if (graph == 'processedData') {
      setGraphTitle('Processed Data')
    } else if (graph == 'apiErrorRate') {
      setGraphTitle('Api Errors')
    }
  }, [graph])


  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === null || bytes === undefined || isNaN(bytes) || bytes === 0) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  // Traceability OTEL
  const [otelConfig, setOtelConfig] = useState(null);
  const [isLoadingOtel, setIsLoadingOtel] = useState(true);
  const [isLoadingOtelUrl, setIsLoadingOtelUrl] = useState(false);

  // Ask Sap
  const [askSapConfig, setAskSapConfig] = useState(null);
  const [isLoadingAskSap, setIsLoadingAskSap] = useState(true);
  const [isLoadingAskSapUrl, setIsLoadingAskSapUrl] = useState(false);

  // Kafka Connect deployment
  const [kafkaConnectConfig, setKafkaConnectConfig] = useState(null);
  const [isLoadingKafkaConnect, setIsLoadingKafkaConnect] = useState(true);

  useEffect(() => {
    const fetchOtelSequence = async () => {
      if (!URL) {
        setIsLoadingOtel(false);
        return;
      }

      try {
        setIsLoadingOtel(true);
        setOtelConfig(null);

        // 1. Llamada para ver si ya existe OTel para este workspace
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_BASE}/builder/api/v1/sap-otel-bridge/getbyworkspaceid/${URL}`,
          config
        );

        if (response.data && response.data.id) {
          // Se detectó que el workspace tiene OTel: mostrar el tab ya mismo
          setOtelConfig(response.data);
          setIsLoadingOtel(false);

          const sapOtelId = response.data.id;
          setIsLoadingOtelUrl(true);
          try {
            const uriResponse = await axios.get(
              `${process.env.NEXT_PUBLIC_API_BASE}/builder/api/v1/sap-otel-bridge/${sapOtelId}/uri`,
              config
            );

            setOtelConfig((prev) => ({
              ...prev,
              url: uriResponse.data // Ajustar si el link viene en uriResponse.data.link
            }));
          } catch (error) {
            console.error("Error fetching OTel uri", error);
          } finally {
            setIsLoadingOtelUrl(false);
          }
        } else {
          setOtelConfig(null);
          setIsLoadingOtel(false);
        }
      } catch (error) {
        console.error("Error fetching OTel sequence", error);
        setOtelConfig(null);
        setIsLoadingOtel(false);
      }
    };

    fetchOtelSequence();
  }, [URL]); // Se dispara cuando cambia el workspaceId

  useEffect(() => {
    const fetchAskSapSequence = async () => {
      if (!URL) {
        setIsLoadingAskSap(false);
        return;
      }

      try {
        setIsLoadingAskSap(true);
        setAskSapConfig(null);

        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_BASE}/builder/api/v1/asksap/workspace/${URL}`,
          config
        );

        if (response.data && response.data.askSapId) {
          // Se detectó que el workspace tiene Ask Sap: mostrar el tab ya mismo
          setAskSapConfig(response.data);
          setIsLoadingAskSap(false);

          const askSapId = response.data.askSapId;
          setIsLoadingAskSapUrl(true);
          try {
            const uriResponse = await axios.get(
              `${process.env.NEXT_PUBLIC_API_BASE}/builder/api/v1/asksap/${askSapId}/uri`,
              config
            );

            setAskSapConfig((prev) => ({
              ...prev,
              url: uriResponse.data
            }));
          } catch (error) {
            console.error("Error fetching Ask Sap uri", error);
          } finally {
            setIsLoadingAskSapUrl(false);
          }
        } else {
          setAskSapConfig(null);
          setIsLoadingAskSap(false);
        }
      } catch (error) {
        console.error("Error fetching Ask Sap sequence", error);
        setAskSapConfig(null);
        setIsLoadingAskSap(false);
      }
    };

    fetchAskSapSequence();
  }, [URL]);

  useEffect(() => {
    const fetchKafkaConnectDeployment = async () => {
      if (!URL) {
        setIsLoadingKafkaConnect(false);
        return;
      }

      try {
        setIsLoadingKafkaConnect(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connect-deployment/${URL}`,
          config
        );

        if (response.data && response.data.id) {
          setKafkaConnectConfig(response.data);
        } else {
          setKafkaConnectConfig(null);
        }
      } catch (error) {
        if (error.response?.status !== 404) {
          console.error('Error fetching Kafka Connect deployment', error);
        }
        setKafkaConnectConfig(null);
      } finally {
        setIsLoadingKafkaConnect(false);
      }
    };

    fetchKafkaConnectDeployment();
  }, [URL]);

  const handleDeleteAskSap = (askSap) => {
    swal.fire({
      title: t('Are you sure?'),
      text: t('You will not be able to recover this Ask Sap configuration!'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: t('Yes, delete it!'),
      cancelButtonText: t('No, keep it'),
      confirmButtonColor: '#d33',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`${process.env.NEXT_PUBLIC_API_BASE}/builder/api/v1/asksap/${askSap.askSapId || askSap.id}`, config);
          toast.success(t('Ask Sap configuration deleted successfully'));
          setAskSapConfig(null);
        } catch (error) {
          console.error("Error deleting Ask Sap:", error);
          toast.error(t('Failed to delete Ask Sap: ') + (error.response?.data?.errors || error.message));
        }
      }
    });
  };

  const handleDeleteOtel = (otel) => {
    swal.fire({
      title: t('Are you sure?'),
      text: t('You will not be able to recover this Traceability configuration!'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: t('Yes, delete it!'),
      cancelButtonText: t('No, keep it'),
      confirmButtonColor: '#d33',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`${process.env.NEXT_PUBLIC_API_BASE}/builder/api/v1/sap-otel-bridge/${otel.id}`, config);
          toast.success(t('Traceability configuration deleted successfully'));
          setOtelConfig(null);
        } catch (error) {
          console.error("Error deleting Traceability:", error);
          toast.error(t('Failed to delete Traceability: ') + (error.response?.data?.errors || error.message));
        }
      }
    });
  };

  return (
    <>
      {metricsDashboard === "topics" ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <WorkspaceHeader
            onGoBack={onGoBack}
            workspaceName={URLName}
            workspaceId={URL}
            addMenuAnchorEl={addMenuAnchorEl}
            openAddMenu={openAddMenu}
            onAddMenuClick={handleAddMenuClick}
            onAddMenuClose={handleAddMenuClose}
            otelConfig={otelConfig}
            isLoadingOtel={isLoadingOtel}
            askSapConfig={askSapConfig}
            isLoadingAskSap={isLoadingAskSap}
            kafkaConnectConfig={kafkaConnectConfig}
            isLoadingKafkaConnect={isLoadingKafkaConnect}
            configPath={configPath}
            router={router}
          />

          <WorkspaceTabsSection
            t={t}
            linkTabValue={linkTabValue}
            onTabChange={handleLinkTabChange}
            otelConfig={otelConfig}
            isLoadingOtelUrl={isLoadingOtelUrl}
            onDeleteOtel={handleDeleteOtel}
            askSapConfig={askSapConfig}
            isLoadingAskSapUrl={isLoadingAskSapUrl}
            onDeleteAskSap={handleDeleteAskSap}
            kafkaConnectConfig={kafkaConnectConfig}
            isLoadingKafkaConnect={isLoadingKafkaConnect}
            myAPI={myAPI}
            loadingApiWorkspace={loadingApiWorkspace}
            connectors={connectors}
            loadingConnectors={loadingConnectors}
            getStatusColor={getStatusColor}
            onViewConnector={(connector) => {
              setConnectorToAction(connector);
              setViewConnectorOpen(true);
            }}
            onEditConnector={(connector) => {
              setConnectorToAction(connector);
              setEditConnectorOpen(true);
              fetchConnectorDetail(connector.id);
            }}
            onDeleteConnector={handleDeleteConnector}
            onRestartConnector={handleRestartConnector}
            onShowStatus={handleViewStatusDetails}
            workspaceId={URL}
            workspaceName={URLName}
            router={router}
          />

          <WorkspaceDashboardSection
            t={t}
            onGoToLogs={() => setMetricsDashboard("logs")}
            onInitDateChange={handleInitDateChange}
            onEndDateChange={handleEndDateChange}
            loadingMetrics={loadingMetrics}
            onGraphChange={handleGraphChange}
            theme={values.theme}
            requests={requests}
            processedData={processedData}
            formatBytes={formatBytes}
            apiAvgLatency={apiAvgLatency}
            apiErrorRate={apiErrorRate}
            graphTitle={graphTitle}
            loadingGraph={loadingGraph}
            displayDateGraph={displayDateGraph}
            displayMetricGraph={displayMetricGraph}
            formatAxisTick={formatAxisTick}
            dashboardTopicMetrics={dashboardTopicMetrics}
            onRowClick={handleRowClick}
            workspaceId={URL}
            workspaceName={URLName}
            kafkaConnectConfig={kafkaConnectConfig}
            router={router}
          />
        </Box>
      ) : (
        <OCIdWorkspaceLogsErrors
          workspaceId={URL}
          changeLogsComponent={() => setMetricsDashboard("topics")}
        />
      )}

      <ViewConnectorDialog
        open={viewConnectorOpen}
        onClose={() => setViewConnectorOpen(false)}
        connector={connectorToAction}
        t={t}
      />

      <UpdateConnectorDialog
        open={editConnectorOpen}
        onClose={handleCloseEditDialog}
        editingConfig={editingConfig}
        loadingConfig={loadingConfig}
        kafkaSecrets={kafkaSecrets}
        onConfigFieldChange={handleConfigFieldChange}
        onUpdateConnector={handleUpdateConnector}
        setEditingConfig={setEditingConfig}
        configJsonText={editConfigJsonText}
        configJsonError={editConfigJsonError}
        onConfigJsonChange={handleEditConfigJsonChange}
        t={t}
      />

      <ConnectorStatusDialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        connector={connectorToAction}
        statusDetails={statusDetails}
        loading={loadingStatusDetails}
        onRefresh={() => connectorToAction && handleViewStatusDetails(connectorToAction)}
        t={t}
      />
    </>
  );
};
