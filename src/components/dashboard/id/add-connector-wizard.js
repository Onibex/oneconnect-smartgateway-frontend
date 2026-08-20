/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Button,
  Card,
  Container,
  Step,
  StepLabel,
  Stepper,
  Typography,
  TextField,
  Grid,
  CardActionArea,
  Stack,
  InputAdornment,
  Divider,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useRouter } from 'next/router';
import { connectorMapping } from '../../../utils/connectorMapping';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faServer, faUser, faLock, faTag, faPenNib, faFile, faPenToSquare } from '@fortawesome/free-solid-svg-icons';
import SettingsIcon from '@mui/icons-material/Settings';
import { styled } from '@mui/material/styles';
import toast from 'react-hot-toast';
import { Scrollbar } from '../../../components/scrollbar';
import PropTypes from 'prop-types';
import axios from 'axios';

const ColorlibStepIconRoot = styled('div')(({ theme, ownerState }) => ({
  backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[700] : '#ccc',
  zIndex: 1,
  color: '#fff',
  width: 40,
  height: 40,
  display: 'flex',
  borderRadius: '50%',
  justifyContent: 'center',
  alignItems: 'center',
  ...(ownerState.active && {
    backgroundColor: '#5195c8'
  }),
}));

function ColorlibStepIcon(props) {
  const { active, completed, className } = props;
  const icons = {
    1: <FontAwesomeIcon icon={faFile} fontSize='large' />,
    2: <FontAwesomeIcon icon={faPenToSquare} fontSize='large' />,
    3: <FontAwesomeIcon icon={faServer} fontSize='large' />,
    4: <SettingsIcon />,
    5: <FontAwesomeIcon icon={faTag} fontSize='large' />,
  };
  return (
    <ColorlibStepIconRoot ownerState={{ completed, active }} className={className}>
      {icons[String(props.icon)]}
    </ColorlibStepIconRoot>
  );
}

ColorlibStepIcon.propTypes = {
  active: PropTypes.bool,
  className: PropTypes.string,
  completed: PropTypes.bool,
  icon: PropTypes.node,
};

export const AddConnectorWizard = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { workspaceId, workspaceName, selectedTopic } = router.query;
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedConnector, setSelectedConnector] = useState('');

  const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
  const [stepperOrientation, setStepperOrientation] = useState('horizontal');
  const [kafkaSecrets, setKafkaSecrets] = useState([]);

  const role = typeof window !== 'undefined' ? sessionStorage.getItem("role") : null;
  const email = role !== "ROLE_ADMIN" ? (typeof window !== 'undefined' ? localStorage.getItem('email') : null) : (typeof window !== 'undefined' ? localStorage.getItem('customerEmail') : null);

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

  useEffect(() => {
    const ensureKafkaConnectConfigured = async () => {
      if (!router.isReady || !workspaceId) return;
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connect-deployment/${workspaceId}`,
          { headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` } }
        );
        if (!response.data?.id) {
          throw new Error('Kafka Connect not configured');
        }
      } catch (error) {
        toast.error(t('Configure Kafka Connect before creating connectors.'));
        router.replace(`/dashboard/id?workspaceId=${workspaceId}&workspaceName=${workspaceName || ''}`);
      }
    };
    ensureKafkaConnectConfigured();
  }, [router.isReady, workspaceId, workspaceName, t, router]);

  useEffect(() => {
    const updateDimensions = () => {
      const newWidth = window.innerWidth;
      setWidth(newWidth);
      setStepperOrientation(newWidth < 667 ? 'vertical' : 'horizontal');
    };
    window.addEventListener("resize", updateDimensions);
    updateDimensions();
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  useEffect(() => {
    if (router.isReady) {
      const { workspaceName, selectedTopic } = router.query;
      // Prepopulate if they haven't been touched yet
      if (!formik.values?.topics && !formik.values?.topics_regex) {
        if (selectedTopic) {
          formik.setFieldValue('topics', selectedTopic);
        } else {
          formik.setFieldValue('topics_regex', `${workspaceName || "default"}.*(?<!_RAWDATA)(?<!_PROCESSING_ERRORS)(?<!_OUTBOUND_ERRORS)`);
        }
      }
    }
  }, [router.isReady, router.query]);

  const handleTopicsChange = (e) => {
    const { name, value } = e.target;
    formik.handleChange(e);

    // Mutual exclusivity for topics and topics.regex
    if (name === 'topics' && value) {
      formik.setFieldValue('topics_regex', '');
    } else if (name === 'topics_regex' && value) {
      formik.setFieldValue('topics', '');
    }
  };

  const steps = [t('Select Connector'), t('Kafka Configuration'), t('Connection Configuration'), t('Additional Settings'), t('Review & Create')];

  const validationSchema = useMemo(() => Yup.object({
    name: Yup.string().required(t('Name is required')),
    connectorClass: Yup.string().required(t('Please select a connector type')),
    onibex_license: activeStep >= 2 && !selectedConnector?.includes('KustoSinkConnector') && !selectedConnector?.includes('BigQuerySinkConnector') && !selectedConnector?.includes('S3SinkConnector') && !selectedConnector?.includes('GcsSinkConnector') && !selectedConnector?.includes('HttpSinkConnector') && !selectedConnector?.includes('IcebergSinkConnector') && !selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.string().required(t('Onibex License is required')) : Yup.string(),
    connection: Yup.object({
      maximumPoolSize: activeStep >= 2 && !selectedConnector?.includes('Hana') && !selectedConnector?.includes('KustoSinkConnector') && !selectedConnector?.includes('BigQuerySinkConnector') && !selectedConnector?.includes('S3SinkConnector') && !selectedConnector?.includes('GcsSinkConnector') && !selectedConnector?.includes('HttpSinkConnector') && !selectedConnector?.includes('IcebergSinkConnector') && !selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.number().required(t('Pool size is required')) : Yup.number(),
      Auth_AccessToken: activeStep >= 2 && selectedConnector?.includes('DataLake') ? Yup.string().required(t('Access token is required')) : Yup.string(),
      ConnCatalog: activeStep >= 2 && selectedConnector?.includes('DataLake') ? Yup.string().required(t('Catalog is required')) : Yup.string(),
      ConnSchema: activeStep >= 2 && selectedConnector?.includes('DataLake') ? Yup.string().required(t('Schema is required')) : Yup.string(),
      host_name: activeStep >= 2 && selectedConnector?.includes('DataLake') ? Yup.string().required(t('Host name is required')) : Yup.string(),
      httpPath: activeStep >= 2 && selectedConnector?.includes('DataLake') ? Yup.string().required(t('HTTP Path is required')) : Yup.string(),
      idleTimeout: activeStep >= 2 && !selectedConnector?.includes('KustoSinkConnector') && !selectedConnector?.includes('BigQuerySinkConnector') && !selectedConnector?.includes('S3SinkConnector') && !selectedConnector?.includes('GcsSinkConnector') && !selectedConnector?.includes('HttpSinkConnector') && !selectedConnector?.includes('IcebergSinkConnector') && !selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.number().required(t('Idle timeout is required')) : Yup.number(),
      timeout: activeStep >= 2 && !selectedConnector?.includes('KustoSinkConnector') && !selectedConnector?.includes('BigQuerySinkConnector') && !selectedConnector?.includes('S3SinkConnector') && !selectedConnector?.includes('GcsSinkConnector') && !selectedConnector?.includes('HttpSinkConnector') && !selectedConnector?.includes('IcebergSinkConnector') && !selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.number().required(t('Timeout is required')) : Yup.number(),
      url: activeStep >= 2 && !selectedConnector?.includes('DataLake') && !selectedConnector?.includes('KustoSinkConnector') && !selectedConnector?.includes('BigQuerySinkConnector') && !selectedConnector?.includes('S3SinkConnector') && !selectedConnector?.includes('GcsSinkConnector') && !selectedConnector?.includes('HttpSinkConnector') && !selectedConnector?.includes('IcebergSinkConnector') && !selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.string().required(t('Connection URL is required')) : Yup.string(),
      user: activeStep >= 2 && selectedConnector?.includes('Hana') ? Yup.string().required(t('User is required')) : Yup.string(),
      password: activeStep >= 2 && selectedConnector?.includes('Hana') ? Yup.string().required(t('Password is required')) : Yup.string(),
    }),
    kusto: Yup.object({
      ingestionUrl: activeStep >= 2 && selectedConnector?.includes('KustoSinkConnector') ? Yup.string().required(t('Ingestion URL is required')) : Yup.string(),
      queryUrl: activeStep >= 2 && selectedConnector?.includes('KustoSinkConnector') ? Yup.string().required(t('Query URL is required')) : Yup.string(),
      aadAuthAppKey: activeStep >= 2 && selectedConnector?.includes('KustoSinkConnector') ? Yup.string().required(t('AAD Auth App Key is required')) : Yup.string(),
      aadAuthAppId: activeStep >= 2 && selectedConnector?.includes('KustoSinkConnector') ? Yup.string().required(t('AAD Auth App ID is required')) : Yup.string(),
      aadAuthAuthority: activeStep >= 2 && selectedConnector?.includes('KustoSinkConnector') ? Yup.string().required(t('AAD Auth Authority is required')) : Yup.string(),
      db: activeStep >= 2 && selectedConnector?.includes('KustoSinkConnector') ? Yup.string().required(t('Database is required')) : Yup.string(),
      table: activeStep >= 2 && selectedConnector?.includes('KustoSinkConnector') ? Yup.string().required(t('Table is required')) : Yup.string(),
      flushSizeBytes: activeStep >= 3 && selectedConnector?.includes('KustoSinkConnector') ? Yup.string().required(t('Flush Size Bytes is required')) : Yup.string(),
      flushIntervalMs: activeStep >= 3 && selectedConnector?.includes('KustoSinkConnector') ? Yup.string().required(t('Flush Interval Ms is required')) : Yup.string(),
    }),
    bigquery: Yup.object({
      project: activeStep >= 2 && selectedConnector?.includes('BigQuerySinkConnector') ? Yup.string().required(t('Project is required')) : Yup.string(),
      defaultDataset: activeStep >= 2 && selectedConnector?.includes('BigQuerySinkConnector') ? Yup.string().required(t('Default Dataset is required')) : Yup.string(),
      keyfile: activeStep >= 2 && selectedConnector?.includes('BigQuerySinkConnector') ? Yup.string().required(t('Keyfile is required')) : Yup.string(),
    }),
    s3: Yup.object({
      bucketName: activeStep >= 2 && selectedConnector?.includes('S3SinkConnector') ? Yup.string().required(t('Bucket Name is required')) : Yup.string(),
      region: activeStep >= 2 && selectedConnector?.includes('S3SinkConnector') ? Yup.string().required(t('Region is required')) : Yup.string(),
      accessKeyId: activeStep >= 2 && selectedConnector?.includes('S3SinkConnector') ? Yup.string().required(t('Access Key ID is required')) : Yup.string(),
      secretAccessKey: activeStep >= 2 && selectedConnector?.includes('S3SinkConnector') ? Yup.string().required(t('Secret Access Key is required')) : Yup.string(),
    }),
    gcs: Yup.object({
      bucketName: activeStep >= 2 && selectedConnector?.includes('GcsSinkConnector') ? Yup.string().required(t('Bucket Name is required')) : Yup.string(),
      credentialsJson: activeStep >= 2 && selectedConnector?.includes('GcsSinkConnector') ? Yup.string().required(t('Credentials JSON is required')) : Yup.string(),
    }),
    http: Yup.object({
      url: activeStep >= 2 && selectedConnector?.includes('HttpSinkConnector') ? Yup.string().required(t('HTTP URL is required')) : Yup.string(),
      oauth2AccessTokenUrl: activeStep >= 2 && selectedConnector?.includes('HttpSinkConnector') ? Yup.string().required(t('OAuth2 Access Token URL is required')) : Yup.string(),
      oauth2ClientId: activeStep >= 2 && selectedConnector?.includes('HttpSinkConnector') ? Yup.string().required(t('OAuth2 Client ID is required')) : Yup.string(),
      oauth2ClientSecret: activeStep >= 2 && selectedConnector?.includes('HttpSinkConnector') ? Yup.string().required(t('OAuth2 Client Secret is required')) : Yup.string(),
    }),
    iceberg: Yup.object({
      tables: activeStep >= 2 && selectedConnector?.includes('IcebergSinkConnector') ? Yup.string().required(t('Iceberg Tables is required')) : Yup.string(),
      ibmIamApiKey: activeStep >= 2 && selectedConnector?.includes('IcebergSinkConnector') ? Yup.string().required(t('IBM IAM API Key is required')) : Yup.string(),
      catalog: activeStep >= 2 && selectedConnector?.includes('IcebergSinkConnector') ? Yup.string().required(t('Catalog is required')) : Yup.string(),
      s3Endpoint: activeStep >= 2 && selectedConnector?.includes('IcebergSinkConnector') ? Yup.string().required(t('S3 Endpoint is required')) : Yup.string(),
      clientRegion: activeStep >= 2 && selectedConnector?.includes('IcebergSinkConnector') ? Yup.string().required(t('Client Region is required')) : Yup.string(),
      headerAccountId: activeStep >= 2 && selectedConnector?.includes('IcebergSinkConnector') ? Yup.string().required(t('Account Id header is required')) : Yup.string(),
      s3AccessKeyId: activeStep >= 2 && selectedConnector?.includes('IcebergSinkConnector') ? Yup.string().required(t('S3 Access Key ID is required')) : Yup.string(),
      s3SecretAccessKey: activeStep >= 2 && selectedConnector?.includes('IcebergSinkConnector') ? Yup.string().required(t('S3 Secret Access Key is required')) : Yup.string(),
      uri: activeStep >= 2 && selectedConnector?.includes('IcebergSinkConnector') ? Yup.string().required(t('Catalog URI is required')) : Yup.string(),
      warehouse: activeStep >= 2 && selectedConnector?.includes('IcebergSinkConnector') ? Yup.string().required(t('Warehouse is required')) : Yup.string(),
    }),
    pgsp: Yup.object({
      dbHostname: activeStep >= 2 && selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.string().required(t('DB Hostname is required')) : Yup.string(),
      dbPort: activeStep >= 2 && selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.string().required(t('DB Port is required')) : Yup.string(),
      dbDatabase: activeStep >= 2 && selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.string().required(t('DB Database is required')) : Yup.string(),
      dbUsername: activeStep >= 2 && selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.string().required(t('DB Username is required')) : Yup.string(),
      dbPassword: activeStep >= 2 && selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.string().required(t('DB Password is required')) : Yup.string(),
      debeziumServerName: activeStep >= 2 && selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.string().required(t('Server Name is required')) : Yup.string(),
      debeziumSlotName: activeStep >= 2 && selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.string().required(t('Slot Name is required')) : Yup.string(),
      debeziumTableIncludeList: activeStep >= 2 && selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.string().required(t('Table Include List is required')) : Yup.string(),
      storedProceduresNames: activeStep >= 2 && selectedConnector?.includes('PostgresqlStoredProcedureSourceConnector') ? Yup.string().required(t('Stored Procedures Names is required')) : Yup.string(),
    }),
    kafkaSecretId: activeStep >= 1 ? Yup.string().required(t('Kafka Secret is required')) : Yup.string(),
  }).test('topics-or-regex', t('Either Topics or Topics Regex is required'), function(values) {
    const isKusto = values.connectorClass?.includes('KustoSinkConnector');
    if (activeStep >= 2) {
      if (isKusto) {
        return !!values.topics;
      } else {
        return !!(values.topics || values.topics_regex);
      }
    }
    return true;
  }), [activeStep, selectedConnector, t]);

  const buildConnectorConfig = (values) => {
    const isKusto = values.connectorClass?.includes('KustoSinkConnector');
    const isBigQuery = values.connectorClass?.includes('BigQuerySinkConnector');
    const isS3 = values.connectorClass?.includes('S3SinkConnector');
    const isGcs = values.connectorClass?.includes('GcsSinkConnector');
    const isHttp = values.connectorClass?.includes('HttpSinkConnector');
    const isIceberg = values.connectorClass?.includes('IcebergSinkConnector');
    const isPgSp = values.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector');

    const config = {
      "name": values.name,
      "connector.class": values.connectorClass,
      "tasks.max": values.tasks_max,
    };

    // Topics handling
    let selectedTopics = null;
    const topicsKey = isPgSp ? 'kafka.topic' : 'topics';
    const topicsRegexKey = isPgSp ? 'kafka.topic.regex' : 'topics.regex';
    if (values.topics) {
      config[topicsKey] = values.topics;
      selectedTopics = values.topics;
    } else if (values.topics_regex) {
      config[topicsRegexKey] = values.topics_regex;
      selectedTopics = values.topics_regex;
    } else {
      const workspacePattern = (workspaceName || "default") + ".*";
      const exclusions = "(?<!_RAWDATA)(?<!_PROCESSING_ERRORS)(?<!_OUTBOUND_ERRORS)";
      config[topicsRegexKey] = workspacePattern + exclusions;
      selectedTopics = workspacePattern + exclusions;
    }

    if (isKusto) {
      // Kusto specific configuration
      config["key.converter"] = "io.confluent.connect.avro.AvroConverter";
      config["value.converter"] = "io.confluent.connect.avro.AvroConverter";
      config["kusto.ingestion.url"] = values.kusto.ingestionUrl;
      config["kusto.query.url"] = values.kusto.queryUrl;
      config["aad.auth.appkey"] = values.kusto.aadAuthAppKey;
      config["aad.auth.appid"] = values.kusto.aadAuthAppId;
      config["aad.auth.authority"] = values.kusto.aadAuthAuthority;

      // Build kusto.tables.topics.mapping
      const topicsArray = values.topics ? values.topics.split(',') : [selectedTopics];
      const mappingArray = topicsArray.map(topic => ({
        topic: topic.trim(),
        db: values.kusto.db,
        table: values.kusto.table,
        format: 'avro'
      }));
      config["kusto.tables.topics.mapping"] = JSON.stringify(mappingArray);

      config["flush.size.bytes"] = values.kusto.flushSizeBytes;
      config["flush.interval.ms"] = values.kusto.flushIntervalMs;
    } else if (isBigQuery) {
      // BigQuery specific configuration
      config["key.converter"] = "io.confluent.connect.avro.AvroConverter";
      config["value.converter"] = "io.confluent.connect.avro.AvroConverter";
      config["transforms"] = "ExtractTimestamp";
      config["transforms.ExtractTimestamp.type"] = "org.apache.kafka.connect.transforms.InsertField$Value";
      config["transforms.ExtractTimestamp.timestamp.field"] = values.timestamp_field || "timestamp";
      config["project"] = values.bigquery.project;
      config["defaultDataset"] = values.bigquery.defaultDataset;
      config["schemaRetriever"] = "com.wepay.kafka.connect.bigquery.retrieve.IdentitySchemaRetriever";
      config["keyfile"] = values.bigquery.keyfile;
      config["sanitizeTopics"] = values.bigquery.sanitizeTopics;
      config["sanitizeFieldNames"] = values.bigquery.sanitizeFieldNames;
      config["kafkaKeyFieldName"] = values.bigquery.kafkaKeyFieldName;
      config["autoCreateTables"] = values.bigquery.autoCreateTables;
      config["allowNewBigQueryFields"] = values.bigquery.allowNewBigQueryFields;
      config["upsertEnabled"] = values.bigquery.upsertEnabled;
      config["deleteEnabled"] = values.bigquery.deleteEnabled;
      if (values.bigquery.datasets) {
        config["datasets"] = values.bigquery.datasets;
      }
    } else if (isS3) {
      // S3 specific configuration
      config["key.converter"] = "io.confluent.connect.avro.AvroConverter";
      config["value.converter"] = "io.confluent.connect.avro.AvroConverter";
      config["format.class"] = values.s3.formatClass;
      config["flush.size"] = values.s3.flushSize;
      config["rotate.schedule.interval.ms"] = values.s3.rotateScheduleIntervalMs;
      config["schema.compatibility"] = values.s3.schemaCompatibility;
      config["s3.bucket.name"] = values.s3.bucketName;
      config["s3.region"] = values.s3.region;
      config["aws.access.key.id"] = values.s3.accessKeyId;
      config["aws.secret.access.key"] = values.s3.secretAccessKey;
      config["storage.class"] = "io.confluent.connect.s3.storage.S3Storage";
      config["partitioner.class"] = "io.confluent.connect.storage.partitioner.DefaultPartitioner";
      config["timezone"] = "UTC";
    } else if (isGcs) {
      // GCS (Aiven) specific configuration
      config["key.converter"] = "io.confluent.connect.avro.AvroConverter";
      config["value.converter"] = "io.confluent.connect.avro.AvroConverter";
      config["gcs.credentials.json"] = values.gcs.credentialsJson;
      config["gcs.bucket.name"] = values.gcs.bucketName;
      config["file.name.template"] = values.gcs.fileNameTemplate;
      config["file.compression.type"] = values.gcs.compressionType;
      config["file.max.records"] = values.gcs.maxRecords;
      config["format.output.type"] = "jsonl";
    } else if (isHttp) {
      // HTTP (Aiven) specific configuration
      config["key.converter"] = "org.apache.kafka.connect.storage.StringConverter";
      config["value.converter"] = "org.apache.kafka.connect.json.JsonConverter";
      config["transforms"] = "wrapPayload";
      config["errors.tolerance"] = "all";
      config["errors.log.enable"] = "true";
      config["errors.log.include.messages"] = "true";
      config["errors.deadletterqueue.topic.name"] = "ask-merge-errors";
      config["errors.deadletterqueue.topic.replication.factor"] = "1";
      config["errors.deadletterqueue.context.headers.enable"] = "true";
      config["transforms.wrapPayload.type"] = "org.apache.kafka.connect.transforms.HoistField$Value";
      config["transforms.wrapPayload.field"] = values.http.wrapPayloadField;
      config["http.url"] = values.http.url;
      config["http.authorization.type"] = values.http.authorizationType;
      config["http.headers.content.type"] = "application/json";
      config["oauth2.access.token.url"] = values.http.oauth2AccessTokenUrl;
      config["oauth2.client.id"] = values.http.oauth2ClientId;
      config["oauth2.client.secret"] = values.http.oauth2ClientSecret;
      config["oauth2.client.scope"] = values.http.oauth2ClientScope;
      config["batching.enabled"] = values.http.batchingEnabled;
      config["max.retries"] = values.http.maxRetries;
      config["retry.backoff.ms"] = values.http.retryBackoffMs;
      config["periodic.executor.enabled"] = values.http.periodicExecutorEnabled;
      config["value.converter.schemas.enable"] = values.http.valueConverterSchemasEnable;
    } else if (isIceberg) {
      // Iceberg specific configuration
      config["key.converter"] = "io.confluent.connect.avro.AvroConverter";
      config["value.converter"] = "io.confluent.connect.avro.AvroConverter";
      config["iceberg.tables"] = values.iceberg.tables;
      config["iceberg.tables.auto-create-enabled"] = values.iceberg.autoCreateEnabled;
      config["iceberg.tables.evolve-schema-enabled"] = values.iceberg.evolveSchemaEnabled;
      config["iceberg.control.commit.interval-ms"] = values.iceberg.commitIntervalMs;
      config["iceberg.control.commit.timeout-ms"] = values.iceberg.commitTimeoutMs;
      config["iceberg.ibm.iam.api-key"] = values.iceberg.ibmIamApiKey;
      config["iceberg.ibm.iam.token-refresh-ms"] = values.iceberg.ibmIamTokenRefreshMs;
      config["iceberg.catalog.catalog"] = values.iceberg.catalog;
      config["iceberg.catalog.s3.endpoint"] = values.iceberg.s3Endpoint;
      config["iceberg.catalog.client.region"] = values.iceberg.clientRegion;
      config["iceberg.catalog.header.AccountId"] = values.iceberg.headerAccountId;
      config["iceberg.catalog.s3.access-key-id"] = values.iceberg.s3AccessKeyId;
      config["iceberg.catalog.s3.secret-access-key"] = values.iceberg.s3SecretAccessKey;
      config["iceberg.catalog.uri"] = values.iceberg.uri;
      config["iceberg.catalog.warehouse"] = values.iceberg.warehouse;
      config["iceberg.catalog.type"] = values.iceberg.catalogType;
      config["iceberg.catalog.s3.path-style-access"] = values.iceberg.s3PathStyleAccess;
    } else if (isPgSp) {
      // PostgreSQL Stored Procedure specific configuration
      config["key.converter"] = "io.confluent.connect.json.JsonSchemaConverter";
      config["value.converter"] = "io.confluent.connect.json.JsonSchemaConverter";
      config["db.hostname"] = values.pgsp.dbHostname;
      config["db.port"] = values.pgsp.dbPort;
      config["db.database"] = values.pgsp.dbDatabase;
      config["db.username"] = values.pgsp.dbUsername;
      config["db.password"] = values.pgsp.dbPassword;
      config["db.ssl.mode"] = values.pgsp.dbSslMode;
      config["debezium.server.name"] = values.pgsp.debeziumServerName;
      config["debezium.server.id"] = values.pgsp.debeziumServerId;
      config["debezium.plugin.name"] = values.pgsp.debeziumPluginName;
      config["debezium.slot.name"] = values.pgsp.debeziumSlotName;
      config["debezium.slot.drop.on.stop"] = values.pgsp.debeziumSlotDropOnStop;
      config["debezium.schema.include.list"] = values.pgsp.debeziumSchemaIncludeList;
      config["debezium.table.include.list"] = values.pgsp.debeziumTableIncludeList;
      config["debezium.snapshot.mode"] = values.pgsp.debeziumSnapshotMode;
      config["stored.procedures.names"] = values.pgsp.storedProceduresNames;
      config["stored.procedures.execution.delay.seconds"] = values.pgsp.storedProceduresExecutionDelaySeconds;
      config["stored.procedures.delete.enabled"] = values.pgsp.storedProceduresDeleteEnabled;
      config["stored.procedures.delete.names"] = values.pgsp.storedProceduresDeleteNames;
      config["stored.procedures.delete.fields"] = values.pgsp.storedProceduresDeleteFields;
      config["confluent.custom.schema.registry.auto"] = values.pgsp.confluentCustomSchemaRegistryAuto;
      config["key.converter.schemas.enable"] = values.pgsp.keyConverterSchemasEnable;
      config["value.converter.schemas.enable"] = values.pgsp.valueConverterSchemasEnable;
    } else {
      // Non-Kusto configuration
      config["onibex.license"] = values.onibex_license;
      config["delete.enabled"] = values.delete.enabled;
      config["insert.mode"] = values.insert.mode;
      config["auto.create"] = values.auto_create;
      config["auto.evolve"] = values.auto_evolve;
      config["pk.mode"] = values.pk_mode;
      config["table.name.format"] = "${topic}";
      config["value.converter"] = "io.confluent.connect.avro.AvroConverter";
      config["key.converter"] = "io.confluent.connect.avro.AvroConverter";

      // Connector Specific Logic
      const isHana = values.connectorClass?.includes('Hana');
      const isClickhouse = values.connectorClass?.includes('Clickhouse');
      const isDataLake = values.connectorClass?.includes('DataLakeSinkConnector');
      const isPresto = values.connectorClass === 'io.confluent.connect.jdbc.JdbcSinkConnector' && values.connectorNameVisual === 'Presto';

      if (isPresto) {
        config["dialect.name"] = "PrestoDatabaseDialect";
        config["transforms"] = "ExtractTimestamp";
        config["transforms.ExtractTimestamp.type"] = "org.apache.kafka.connect.transforms.InsertField$Value";
        config["transforms.ExtractTimestamp.timestamp.field"] = values.timestamp_field || "event_ts";
        config["consumer.override.max.poll.records"] = values.presto.maxPollRecords;
        config["consumer.override.max.poll.interval.ms"] = values.presto.maxPollIntervalMs;
        config["batch.size"] = values.presto.batchSize;
      }

      if (isHana) {
        config["dialect.name"] = "SapHanaDatabaseDialect";
        config["transforms"] = "ExtractTimestamp";
        config["transforms.ExtractTimestamp.type"] = "org.apache.kafka.connect.transforms.InsertField$Value";
        config["transforms.ExtractTimestamp.timestamp.field"] = values.timestamp_field || "event_ts";
        config["batch.size"] = values.batch_size;
        config["offset.flush.interval.ms"] = values.offset_flush_interval_ms;
        config["auto.offset.reset"] = values.auto_offset_reset;
      }

      if (isClickhouse) {
        config["pk.fields"] = values.pk_fields || "";
        config["transforms"] = "ExtractTimestamp";
        config["transforms.ExtractTimestamp.type"] = "org.apache.kafka.connect.transforms.InsertField$Value";
        config["transforms.ExtractTimestamp.timestamp.field"] = values.timestamp_field || "timestamp";

        // Remove converters for Clickhouse as requested
        delete config["key.converter"];
        delete config["value.converter"];
      }

      if (isDataLake) {
        config["pk.fields"] = values.pk_fields || "";
        config["transforms"] = "ExtractTimestamp";
        config["transforms.ExtractTimestamp.type"] = "org.apache.kafka.connect.transforms.InsertField$Value";
        config["transforms.ExtractTimestamp.timestamp.field"] = values.timestamp_field || "event_ts";
      }

      // Connection fields - Filtered by connector type to avoid sending irrelevant data
      Object.keys(values.connection).forEach(key => {
        if (values.connection[key]) {
          // Logic to include only relevant keys per connector type
          let isRelevant = true;
          if (isHana) {
            // HANA only uses url, user, password and timeouts
            const hanaKeys = ['url', 'user', 'password', 'idleTimeout', 'timeout'];
            if (!hanaKeys.includes(key)) isRelevant = false;
          } else if (isDataLake) {
            // DataLake (Databricks) uses host_name, Auth_AccessToken, ConnCatalog, ConnSchema, httpPath and timeouts
            const dataLakeKeys = ['host_name', 'Auth_AccessToken', 'ConnCatalog', 'ConnSchema', 'httpPath', 'idleTimeout', 'timeout'];
            if (!dataLakeKeys.includes(key)) isRelevant = false;
          } else if (isPresto) {
            // Presto only uses url, user and password
            const prestoKeys = ['url', 'user', 'password'];
            if (!prestoKeys.includes(key)) isRelevant = false;
          } else {
            // Standard JDBC connectors use url, user, password, maximumPoolSize and timeouts
            const jdbcKeys = ['url', 'user', 'password', 'maximumPoolSize', 'idleTimeout', 'timeout'];
            if (!jdbcKeys.includes(key)) isRelevant = false;
          }

          if (isRelevant) {
            config[`connection.${key}`] = values.connection[key];
          }
        }
      });
    }

    return config;
  };

  const [configJsonText, setConfigJsonText] = useState('');
  const [configJsonError, setConfigJsonError] = useState('');

  const handleConfigJsonChange = (text) => {
    setConfigJsonText(text);
    try {
      JSON.parse(text);
      setConfigJsonError('');
    } catch (error) {
      setConfigJsonError(t('Invalid JSON: ') + error.message);
    }
  };

  const formik = useFormik({
    initialValues: {
      name: '',
      connectorClass: '',
      onibex_license: '',
      tasks_max: '1',
      connection: {
        maximumPoolSize: '1',
        Auth_AccessToken: '',
        ConnCatalog: '',
        ConnSchema: '',
        host_name: '',
        httpPath: '',
        idleTimeout: '30000',
        timeout: '10000',
        url: '',
        user: '',
        password: '',
      },
      kusto: {
        ingestionUrl: '',
        queryUrl: '',
        aadAuthAppKey: '',
        aadAuthAppId: '',
        aadAuthAuthority: '',
        db: '',
        table: '',
        flushSizeBytes: '10000',
        flushIntervalMs: '10000'
      },
      bigquery: {
        project: '',
        defaultDataset: '',
        keyfile: '',
        kafkaKeyFieldName: '',
        sanitizeTopics: 'true',
        sanitizeFieldNames: 'true',
        autoCreateTables: 'true',
        allowNewBigQueryFields: 'true',
        upsertEnabled: 'true',
        deleteEnabled: 'true',
        datasets: ''
      },
      s3: {
        bucketName: '',
        region: '',
        accessKeyId: '',
        secretAccessKey: '',
        formatClass: 'io.confluent.connect.s3.format.json.JsonFormat',
        flushSize: '10',
        rotateScheduleIntervalMs: '10000',
        schemaCompatibility: 'FULL',
        storageClass: 'io.confluent.connect.s3.storage.S3Storage',
        partitionerClass: 'io.confluent.connect.storage.partitioner.DefaultPartitioner',
        timezone: 'UTC'
      },
      gcs: {
        bucketName: '',
        credentialsJson: '',
        fileNameTemplate: '{{topic}}/{{partition}}/{{start_offset}}',
        compressionType: 'none',
        maxRecords: '3'
      },
      http: {
        url: '',
        wrapPayloadField: 'payload',
        authorizationType: 'oauth2',
        oauth2AccessTokenUrl: '',
        oauth2ClientId: '',
        oauth2ClientSecret: '',
        oauth2ClientScope: 'openid',
        batchingEnabled: 'false',
        maxRetries: '5',
        retryBackoffMs: '10000',
        periodicExecutorEnabled: 'false',
        valueConverterSchemasEnable: 'false'
      },
      iceberg: {
        tables: '',
        autoCreateEnabled: 'true',
        evolveSchemaEnabled: 'true',
        commitIntervalMs: '10000',
        commitTimeoutMs: '30000',
        ibmIamApiKey: '',
        ibmIamTokenRefreshMs: '3300000',
        catalog: '',
        s3Endpoint: '',
        clientRegion: '',
        headerAccountId: '',
        s3AccessKeyId: '',
        s3SecretAccessKey: '',
        uri: '',
        warehouse: '',
        catalogType: 'rest',
        s3PathStyleAccess: 'true'
      },
      pgsp: {
        dbHostname: '',
        dbPort: '5432',
        dbDatabase: '',
        dbUsername: '',
        dbPassword: '',
        dbSslMode: 'prefer',
        debeziumServerName: '',
        debeziumServerId: '1',
        debeziumPluginName: 'pgoutput',
        debeziumSlotName: '',
        debeziumSlotDropOnStop: 'false',
        debeziumSchemaIncludeList: 'public',
        debeziumTableIncludeList: '',
        debeziumSnapshotMode: 'initial',
        storedProceduresNames: '',
        storedProceduresExecutionDelaySeconds: '5',
        storedProceduresDeleteEnabled: 'false',
        storedProceduresDeleteNames: '',
        storedProceduresDeleteFields: '',
        confluentCustomSchemaRegistryAuto: 'true',
        keyConverterSchemasEnable: 'false',
        valueConverterSchemasEnable: 'false'
      },
      presto: {
        maxPollRecords: '5',
        maxPollIntervalMs: '3600000',
        batchSize: '5'
      },
      delete: {
        enabled: 'true'
      },
      insert: {
        mode: 'UPSERT'
      },
      pk_mode: 'record_key',
      auto_create: 'true',
      auto_evolve: 'true',
      timestamp_field: '',
      pk_fields: '',
      topics_regex: '',
      topics: '',
      batch_size: '100',
      offset_flush_interval_ms: '500',
      auto_offset_reset: 'latest',
      kafkaSecretId: ''
    },
    validationSchema,
    onSubmit: async (values) => {
      if (activeStep === steps.length - 1) {
        let config;
        try {
          config = JSON.parse(configJsonText);
        } catch (error) {
          toast.error(t('The JSON configuration is not valid. Please fix it before continuing.'));
          return;
        }

        setIsSubmitting(true);
        const loadingToast = toast.loading(t('Initializing connector creation...'));

        const payload = {
          connectorName: values.name,
          workspaceId: workspaceId,
          kafkaSecretId: values.kafkaSecretId,
          connectorVariant: values.connectorNameVisual,
          config: config
        };

        try {
          await axios.post(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/kafka-connectors`, payload, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
          });

          toast.success(t('Connector created successfully!'), { id: loadingToast });
          setIsSubmitting(false);
          router.push({
            pathname: '/dashboard/id',
            query: { workspaceId, workspaceName }
          });
        } catch (error) {
          console.error("Error creating connector:", error);
          toast.error(t('Failed to create connector: ') + (error.response?.data?.errors || error.response?.data?.message || error.message), { id: loadingToast });
          setIsSubmitting(false);
        }
      } else {
        handleNext();
      }
    }
  });

  // Keep the JSON preview in sync with the form whenever the Review step is (re)entered
  useEffect(() => {
    if (activeStep === steps.length - 1) {
      const generated = buildConnectorConfig(formik.values);
      setConfigJsonText(JSON.stringify(generated, null, 2));
      setConfigJsonError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStep]);

  const handleResetConfigJson = () => {
    const generated = buildConnectorConfig(formik.values);
    setConfigJsonText(JSON.stringify(generated, null, 2));
    setConfigJsonError('');
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0: {
        const visualConnectors = [];
  
        Object.entries(connectorMapping).forEach(([classKey, details]) => {
          if (classKey.includes('Clickhouse') && details.logo === '') return; 
  
          if (classKey === "io.confluent.connect.jdbc.JdbcSinkConnector") {
            visualConnectors.push({
              id: "sqlserver", 
              connectorClass: classKey,
              name: "SQL Server",
              logo: "/static/connectors/sqlserver.png"
            });
            visualConnectors.push({
              id: "postgresql",
              connectorClass: classKey,
              name: "PostgreSQL",
              logo: "/static/connectors/postgresql.png" // Su logo dedicado
            });
            visualConnectors.push({
              id: "presto",
              connectorClass: classKey,
              name: "Presto",
              logo: "/static/connectors/presto.png"
            });
          } else {
            // Los demás conectores pasan exactamente igual
            visualConnectors.push({
              id: classKey,
              connectorClass: classKey,
              ...details
            });
          }
        });
  
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 3, color: '#5195c8', textAlign: 'center' }}>
              {t('Step 1: Choose your Connector')}
            </Typography>
            <Grid container spacing={3} justifyContent="center">
              {visualConnectors.map((item) => {
                // Comparamos el estado actual usando tanto la clase de Kafka como el nombre/ID específico elegido
                // Esto asegura que si escoge PostgreSQL, se marque la tarjeta correcta y no ambas a la vez
                const isSelected = 
                  formik.values.connectorClass === item.connectorClass && 
                  formik.values.connectorNameVisual === item.name; 
  
                return (
                  <Grid item xs={12} sm={4} key={item.id}>
                    <Card
                      sx={{
                        height: '100%',
                        border: isSelected ? '2px solid #5195c8' : '1px solid transparent',
                        boxShadow: isSelected ? 4 : 1,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          boxShadow: 3,
                          transform: 'translateY(-4px)'
                        }
                      }}
                    >
                      <CardActionArea
                        onClick={() => {
                          // Enviamos la clase real a Kafka
                          formik.setFieldValue('connectorClass', item.connectorClass);
                          // Guardamos una variable auxiliar en formik para saber cuál de las dos tarjetas idénticas está activa
                          formik.setFieldValue('connectorNameVisual', item.name);
                          
                          setSelectedConnector(item.connectorClass);
                        }}
                        sx={{ height: '100%', p: 2, textAlign: 'center' }}
                      >
                        <Box sx={{ mb: 1.5 }}>
                          <img
                            src={item.logo}
                            alt={item.name}
                            style={{ width: 48, height: 48, objectFit: 'contain' }}
                            onError={(e) => { e.target.src = '/static/connectors/default.png'; }}
                          />
                        </Box>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {item.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.connectorClass.split('.').pop()}
                        </Typography>
                      </CardActionArea>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
            
            {formik.touched.connectorClass && formik.errors.connectorClass && (
              <Typography variant="caption" color="error" sx={{ mt: 2, display: 'block', textAlign: 'center' }}>
                {formik.errors.connectorClass}
              </Typography>
            )}
  
            <Box sx={{ mt: 5 }}>
              <Typography variant="h6" sx={{ mb: 2, color: '#5195c8' }}>
                {t('General Information')}
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    sx={{ width: 320 }}
                    label={t('Connector Instance Name')}
                    placeholder={t('e.g. My Database Connector')}
                    name="name"
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.name}
                    error={Boolean(formik.touched.name && formik.errors.name)}
                    helperText={formik.touched.name && formik.errors.name}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <FontAwesomeIcon icon={faTag} color="#5195c8" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              </Grid>
            </Box>
          </Box>
        );
      }
      case 1:
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 3, color: '#5195c8', textAlign: 'center' }}>
              {t('Step 2: Kafka Configuration')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
              {t('Select the Kafka Secret that contains the connection details for your Confluent cluster.')}
            </Typography>
            <Grid container spacing={3} justifyContent="center">
              <Grid item xs={12} md={8}>
                <TextField
                  fullWidth
                  select
                  name="kafkaSecretId"
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  value={formik.values.kafkaSecretId}
                  error={Boolean(formik.touched.kafkaSecretId && formik.errors.kafkaSecretId)}
                  helperText={formik.touched.kafkaSecretId && formik.errors.kafkaSecretId}
                  SelectProps={{ native: true }}
                >
                  <option value="" disabled>{t('Choose a secret...')}</option>
                  {kafkaSecrets.map((secret) => (
                    <option key={secret.id} value={secret.id}>
                      {secret.displayName || secret.secretName}
                    </option>
                  ))}
                </TextField>
                {kafkaSecrets.length === 0 && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    {t('No Kafka secrets found. Please create one in the Kafka Secrets section first.')}
                  </Typography>
                )}
              </Grid>
            </Grid>
          </Box>
        );
      case 2:
        const currentConnector = connectorMapping[formik.values.connectorClass] || { name: 'Connector' };
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 3, color: '#5195c8', textAlign: 'center' }}>
              {t('Step 3: {{name}} Connection Configuration', { name: currentConnector.name })}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
              {t('Provide the JDBC connection details and behavior settings for your {{name}} service.', { name: currentConnector.name })}
            </Typography>
            <Box sx={{ p: 1 }}>
              <Grid container spacing={3}>
                {formik.values.connectorClass?.includes('KustoSinkConnector') ? (
                  // Microsoft Fabric (Kusto) Specific Fields
                  <>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Ingestion URL')}
                        name="kusto.ingestionUrl"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.kusto.ingestionUrl}
                        error={Boolean(formik.touched.kusto?.ingestionUrl && formik.errors.kusto?.ingestionUrl)}
                        helperText={formik.touched.kusto?.ingestionUrl && formik.errors.kusto?.ingestionUrl}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Query URL')}
                        name="kusto.queryUrl"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.kusto.queryUrl}
                        error={Boolean(formik.touched.kusto?.queryUrl && formik.errors.kusto?.queryUrl)}
                        helperText={formik.touched.kusto?.queryUrl && formik.errors.kusto?.queryUrl}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        type="password"
                        label={t('AAD Auth App Key')}
                        name="kusto.aadAuthAppKey"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.kusto.aadAuthAppKey}
                        error={Boolean(formik.touched.kusto?.aadAuthAppKey && formik.errors.kusto?.aadAuthAppKey)}
                        helperText={formik.touched.kusto?.aadAuthAppKey && formik.errors.kusto?.aadAuthAppKey}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('AAD Auth App ID')}
                        name="kusto.aadAuthAppId"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.kusto.aadAuthAppId}
                        error={Boolean(formik.touched.kusto?.aadAuthAppId && formik.errors.kusto?.aadAuthAppId)}
                        helperText={formik.touched.kusto?.aadAuthAppId && formik.errors.kusto?.aadAuthAppId}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('AAD Auth Authority')}
                        name="kusto.aadAuthAuthority"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.kusto.aadAuthAuthority}
                        error={Boolean(formik.touched.kusto?.aadAuthAuthority && formik.errors.kusto?.aadAuthAuthority)}
                        helperText={formik.touched.kusto?.aadAuthAuthority && formik.errors.kusto?.aadAuthAuthority}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Database')}
                        name="kusto.db"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.kusto.db}
                        error={Boolean(formik.touched.kusto?.db && formik.errors.kusto?.db)}
                        helperText={formik.touched.kusto?.db && formik.errors.kusto?.db}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Table')}
                        name="kusto.table"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.kusto.table}
                        error={Boolean(formik.touched.kusto?.table && formik.errors.kusto?.table)}
                        helperText={formik.touched.kusto?.table && formik.errors.kusto?.table}
                      />
                    </Grid>
                  </>
                ) : formik.values.connectorClass?.includes('BigQuerySinkConnector') ? (
                  // BigQuery Specific Fields
                  <>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Project')}
                        name="bigquery.project"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.bigquery.project}
                        error={Boolean(formik.touched.bigquery?.project && formik.errors.bigquery?.project)}
                        helperText={formik.touched.bigquery?.project && formik.errors.bigquery?.project}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Default Dataset')}
                        name="bigquery.defaultDataset"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.bigquery.defaultDataset}
                        error={Boolean(formik.touched.bigquery?.defaultDataset && formik.errors.bigquery?.defaultDataset)}
                        helperText={formik.touched.bigquery?.defaultDataset && formik.errors.bigquery?.defaultDataset}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        
                        label={t('Keyfile')}
                        name="bigquery.keyfile"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.bigquery.keyfile}
                        error={Boolean(formik.touched.bigquery?.keyfile && formik.errors.bigquery?.keyfile)}
                        helperText={formik.touched.bigquery?.keyfile && formik.errors.bigquery?.keyfile}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Kafka Key Field Name')}
                        name="bigquery.kafkaKeyFieldName"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.bigquery.kafkaKeyFieldName}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Datasets')}
                        name="bigquery.datasets"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.bigquery.datasets}
                      />
                    </Grid>
                  </>
                ) : formik.values.connectorClass?.includes('S3SinkConnector') ? (
                  // S3 Specific Fields
                  <>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Bucket Name')}
                        name="s3.bucketName"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.s3.bucketName}
                        error={Boolean(formik.touched.s3?.bucketName && formik.errors.s3?.bucketName)}
                        helperText={formik.touched.s3?.bucketName && formik.errors.s3?.bucketName}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Region')}
                        name="s3.region"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.s3.region}
                        error={Boolean(formik.touched.s3?.region && formik.errors.s3?.region)}
                        helperText={formik.touched.s3?.region && formik.errors.s3?.region}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Access Key ID')}
                        name="s3.accessKeyId"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.s3.accessKeyId}
                        error={Boolean(formik.touched.s3?.accessKeyId && formik.errors.s3?.accessKeyId)}
                        helperText={formik.touched.s3?.accessKeyId && formik.errors.s3?.accessKeyId}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        type="password"
                        label={t('Secret Access Key')}
                        name="s3.secretAccessKey"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.s3.secretAccessKey}
                        error={Boolean(formik.touched.s3?.secretAccessKey && formik.errors.s3?.secretAccessKey)}
                        helperText={formik.touched.s3?.secretAccessKey && formik.errors.s3?.secretAccessKey}
                      />
                    </Grid>
                  </>
                ) : formik.values.connectorClass?.includes('GcsSinkConnector') ? (
                  // GCS (Aiven) Specific Fields
                  <>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Bucket Name')}
                        name="gcs.bucketName"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.gcs.bucketName}
                        error={Boolean(formik.touched.gcs?.bucketName && formik.errors.gcs?.bucketName)}
                        helperText={formik.touched.gcs?.bucketName && formik.errors.gcs?.bucketName}
                      />
                    </Grid>
                  </>
                ) : formik.values.connectorClass?.includes('HttpSinkConnector') ? (
                  // HTTP (Aiven) Specific Fields
                  <>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label={t('HTTP URL')}
                        placeholder="https://..."
                        name="http.url"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.http.url}
                        error={Boolean(formik.touched.http?.url && formik.errors.http?.url)}
                        helperText={formik.touched.http?.url && formik.errors.http?.url}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Wrap Payload Field')}
                        name="http.wrapPayloadField"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.http.wrapPayloadField}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Authorization Type')}
                        name="http.authorizationType"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.http.authorizationType}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label={t('OAuth2 Access Token URL')}
                        placeholder="https://..."
                        name="http.oauth2AccessTokenUrl"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.http.oauth2AccessTokenUrl}
                        error={Boolean(formik.touched.http?.oauth2AccessTokenUrl && formik.errors.http?.oauth2AccessTokenUrl)}
                        helperText={formik.touched.http?.oauth2AccessTokenUrl && formik.errors.http?.oauth2AccessTokenUrl}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('OAuth2 Client ID')}
                        name="http.oauth2ClientId"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.http.oauth2ClientId}
                        error={Boolean(formik.touched.http?.oauth2ClientId && formik.errors.http?.oauth2ClientId)}
                        helperText={formik.touched.http?.oauth2ClientId && formik.errors.http?.oauth2ClientId}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        type="password"
                        label={t('OAuth2 Client Secret')}
                        name="http.oauth2ClientSecret"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.http.oauth2ClientSecret}
                        error={Boolean(formik.touched.http?.oauth2ClientSecret && formik.errors.http?.oauth2ClientSecret)}
                        helperText={formik.touched.http?.oauth2ClientSecret && formik.errors.http?.oauth2ClientSecret}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('OAuth2 Client Scope')}
                        name="http.oauth2ClientScope"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.http.oauth2ClientScope}
                      />
                    </Grid>
                  </>
                ) : formik.values.connectorClass?.includes('IcebergSinkConnector') ? (
                  // Iceberg Specific Fields
                  <>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label={t('Iceberg Tables')}
                        placeholder="public.my_table"
                        name="iceberg.tables"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.tables}
                        error={Boolean(formik.touched.iceberg?.tables && formik.errors.iceberg?.tables)}
                        helperText={formik.touched.iceberg?.tables && formik.errors.iceberg?.tables}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Catalog')}
                        name="iceberg.catalog"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.catalog}
                        error={Boolean(formik.touched.iceberg?.catalog && formik.errors.iceberg?.catalog)}
                        helperText={formik.touched.iceberg?.catalog && formik.errors.iceberg?.catalog}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Catalog Type')}
                        name="iceberg.catalogType"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.catalogType}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label={t('Catalog URI')}
                        placeholder="https://..."
                        name="iceberg.uri"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.uri}
                        error={Boolean(formik.touched.iceberg?.uri && formik.errors.iceberg?.uri)}
                        helperText={formik.touched.iceberg?.uri && formik.errors.iceberg?.uri}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Warehouse')}
                        name="iceberg.warehouse"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.warehouse}
                        error={Boolean(formik.touched.iceberg?.warehouse && formik.errors.iceberg?.warehouse)}
                        helperText={formik.touched.iceberg?.warehouse && formik.errors.iceberg?.warehouse}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('S3 Endpoint')}
                        placeholder="https://s3.us-east-1.amazonaws.com"
                        name="iceberg.s3Endpoint"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.s3Endpoint}
                        error={Boolean(formik.touched.iceberg?.s3Endpoint && formik.errors.iceberg?.s3Endpoint)}
                        helperText={formik.touched.iceberg?.s3Endpoint && formik.errors.iceberg?.s3Endpoint}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Client Region')}
                        name="iceberg.clientRegion"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.clientRegion}
                        error={Boolean(formik.touched.iceberg?.clientRegion && formik.errors.iceberg?.clientRegion)}
                        helperText={formik.touched.iceberg?.clientRegion && formik.errors.iceberg?.clientRegion}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Account Id Header')}
                        name="iceberg.headerAccountId"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.headerAccountId}
                        error={Boolean(formik.touched.iceberg?.headerAccountId && formik.errors.iceberg?.headerAccountId)}
                        helperText={formik.touched.iceberg?.headerAccountId && formik.errors.iceberg?.headerAccountId}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        type="password"
                        label={t('IBM IAM API Key')}
                        name="iceberg.ibmIamApiKey"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.ibmIamApiKey}
                        error={Boolean(formik.touched.iceberg?.ibmIamApiKey && formik.errors.iceberg?.ibmIamApiKey)}
                        helperText={formik.touched.iceberg?.ibmIamApiKey && formik.errors.iceberg?.ibmIamApiKey}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('S3 Access Key ID')}
                        name="iceberg.s3AccessKeyId"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.s3AccessKeyId}
                        error={Boolean(formik.touched.iceberg?.s3AccessKeyId && formik.errors.iceberg?.s3AccessKeyId)}
                        helperText={formik.touched.iceberg?.s3AccessKeyId && formik.errors.iceberg?.s3AccessKeyId}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        type="password"
                        label={t('S3 Secret Access Key')}
                        name="iceberg.s3SecretAccessKey"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.s3SecretAccessKey}
                        error={Boolean(formik.touched.iceberg?.s3SecretAccessKey && formik.errors.iceberg?.s3SecretAccessKey)}
                        helperText={formik.touched.iceberg?.s3SecretAccessKey && formik.errors.iceberg?.s3SecretAccessKey}
                      />
                    </Grid>
                  </>
                ) : formik.values.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? (
                  // PostgreSQL Stored Procedure Specific Fields
                  <>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('DB Hostname')}
                        name="pgsp.dbHostname"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.dbHostname}
                        error={Boolean(formik.touched.pgsp?.dbHostname && formik.errors.pgsp?.dbHostname)}
                        helperText={formik.touched.pgsp?.dbHostname && formik.errors.pgsp?.dbHostname}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('DB Port')}
                        name="pgsp.dbPort"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.dbPort}
                        error={Boolean(formik.touched.pgsp?.dbPort && formik.errors.pgsp?.dbPort)}
                        helperText={formik.touched.pgsp?.dbPort && formik.errors.pgsp?.dbPort}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('DB Database')}
                        name="pgsp.dbDatabase"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.dbDatabase}
                        error={Boolean(formik.touched.pgsp?.dbDatabase && formik.errors.pgsp?.dbDatabase)}
                        helperText={formik.touched.pgsp?.dbDatabase && formik.errors.pgsp?.dbDatabase}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('DB Username')}
                        name="pgsp.dbUsername"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.dbUsername}
                        error={Boolean(formik.touched.pgsp?.dbUsername && formik.errors.pgsp?.dbUsername)}
                        helperText={formik.touched.pgsp?.dbUsername && formik.errors.pgsp?.dbUsername}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        type="password"
                        label={t('DB Password')}
                        name="pgsp.dbPassword"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.dbPassword}
                        error={Boolean(formik.touched.pgsp?.dbPassword && formik.errors.pgsp?.dbPassword)}
                        helperText={formik.touched.pgsp?.dbPassword && formik.errors.pgsp?.dbPassword}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        select
                        label={t('DB SSL Mode')}
                        name="pgsp.dbSslMode"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.dbSslMode}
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
                      <TextField
                        fullWidth
                        label={t('Debezium Server Name')}
                        name="pgsp.debeziumServerName"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.debeziumServerName}
                        error={Boolean(formik.touched.pgsp?.debeziumServerName && formik.errors.pgsp?.debeziumServerName)}
                        helperText={formik.touched.pgsp?.debeziumServerName && formik.errors.pgsp?.debeziumServerName}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Debezium Server ID')}
                        name="pgsp.debeziumServerId"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.debeziumServerId}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Debezium Plugin Name')}
                        name="pgsp.debeziumPluginName"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.debeziumPluginName}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Debezium Slot Name')}
                        name="pgsp.debeziumSlotName"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.debeziumSlotName}
                        error={Boolean(formik.touched.pgsp?.debeziumSlotName && formik.errors.pgsp?.debeziumSlotName)}
                        helperText={formik.touched.pgsp?.debeziumSlotName && formik.errors.pgsp?.debeziumSlotName}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Debezium Schema Include List')}
                        name="pgsp.debeziumSchemaIncludeList"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.debeziumSchemaIncludeList}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Debezium Table Include List')}
                        name="pgsp.debeziumTableIncludeList"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.debeziumTableIncludeList}
                        error={Boolean(formik.touched.pgsp?.debeziumTableIncludeList && formik.errors.pgsp?.debeziumTableIncludeList)}
                        helperText={formik.touched.pgsp?.debeziumTableIncludeList && formik.errors.pgsp?.debeziumTableIncludeList}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label={t('Stored Procedures Names')}
                        name="pgsp.storedProceduresNames"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.storedProceduresNames}
                        error={Boolean(formik.touched.pgsp?.storedProceduresNames && formik.errors.pgsp?.storedProceduresNames)}
                        helperText={formik.touched.pgsp?.storedProceduresNames && formik.errors.pgsp?.storedProceduresNames}
                      />
                    </Grid>
                  </>
                ) : formik.values.connectorClass?.includes('DataLake') ? (
                  // Databricks Specific Fields
                  <>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Host Name')}
                        name="connection.host_name"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.connection.host_name}
                        error={Boolean(formik.touched.connection?.host_name && formik.errors.connection?.host_name)}
                        helperText={formik.touched.connection?.host_name && formik.errors.connection?.host_name}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('HTTP Path')}
                        name="connection.httpPath"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.connection.httpPath}
                        error={Boolean(formik.touched.connection?.httpPath && formik.errors.connection?.httpPath)}
                        helperText={formik.touched.connection?.httpPath && formik.errors.connection?.httpPath}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Catalog')}
                        name="connection.ConnCatalog"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.connection.ConnCatalog}
                        error={Boolean(formik.touched.connection?.ConnCatalog && formik.errors.connection?.ConnCatalog)}
                        helperText={formik.touched.connection?.ConnCatalog && formik.errors.connection?.ConnCatalog}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Schema')}
                        name="connection.ConnSchema"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.connection.ConnSchema}
                        error={Boolean(formik.touched.connection?.ConnSchema && formik.errors.connection?.ConnSchema)}
                        helperText={formik.touched.connection?.ConnSchema && formik.errors.connection?.ConnSchema}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        type="password"
                        label={t('Access Token')}
                        name="connection.Auth_AccessToken"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.connection.Auth_AccessToken}
                        error={Boolean(formik.touched.connection?.Auth_AccessToken && formik.errors.connection?.Auth_AccessToken)}
                        helperText={formik.touched.connection?.Auth_AccessToken && formik.errors.connection?.Auth_AccessToken}
                      />
                    </Grid>
                  </>
                ) : (
                  // Generic JDBC Fields (Snowflake, Hana, Clickhouse, etc.)
                  <>
                    {formik.values.connectorClass?.includes('Hana') && (
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label={t('JDBC Connection URL')}
                          placeholder="jdbc:sap://..."
                          name="connection.url"
                          onBlur={formik.handleBlur}
                          onChange={formik.handleChange}
                          value={formik.values.connection.url}
                          error={Boolean(formik.touched.connection?.url && formik.errors.connection?.url)}
                          helperText={formik.touched.connection?.url && formik.errors.connection?.url}
                        />
                      </Grid>
                    )}
                    {formik.values.connectorClass?.includes('Clickhouse') && (
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label={t('Host Name')}
                          placeholder="e.g. clickhouse.example.com"
                          name="connection.host_name"
                          onBlur={formik.handleBlur}
                          onChange={formik.handleChange}
                          value={formik.values.connection.host_name}
                          error={Boolean(formik.touched.connection?.host_name && formik.errors.connection?.host_name)}
                          helperText={formik.touched.connection?.host_name && formik.errors.connection?.host_name}
                        />
                      </Grid>
                    )}
                    {!formik.values.connectorClass?.includes('Hana') && !formik.values.connectorClass?.includes('Clickhouse') && (
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label={t('JDBC Connection URL')}
                          placeholder="jdbc:..."
                          name="connection.url"
                          onBlur={formik.handleBlur}
                          onChange={formik.handleChange}
                          value={formik.values.connection.url}
                          error={Boolean(formik.touched.connection?.url && formik.errors.connection?.url)}
                          helperText={formik.touched.connection?.url && formik.errors.connection?.url}
                        />
                      </Grid>
                    )}
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('Connection User')}
                        name="connection.user"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.connection.user}
                        error={Boolean(formik.touched.connection?.user && formik.errors.connection?.user)}
                        helperText={formik.touched.connection?.user && formik.errors.connection?.user}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        type="password"
                        label={t('Connection Password')}
                        name="connection.password"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.connection.password}
                        error={Boolean(formik.touched.connection?.password && formik.errors.connection?.password)}
                        helperText={formik.touched.connection?.password && formik.errors.connection?.password}
                      />
                    </Grid>
                  </>
                )}

                {formik.values.connectorClass?.includes('DataLakeSinkConnector') && (
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('Timestamp Field')}
                      name="timestamp_field"
                      placeholder="event_ts"
                      onBlur={formik.handleBlur}
                      onChange={formik.handleChange}
                      value={formik.values.timestamp_field}
                    />
                  </Grid>
                )}
                {formik.values.connectorClass?.includes('DataLakeSinkConnector') && (
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('PK Fields')}
                      name="pk_fields"
                      placeholder={t('Comma-separated fields')}
                      onBlur={formik.handleBlur}
                      onChange={formik.handleChange}
                      value={formik.values.pk_fields}
                    />
                  </Grid>
                )}
                {!formik.values.connectorClass?.includes('KustoSinkConnector') && !formik.values.connectorClass?.includes('BigQuerySinkConnector') && !formik.values.connectorClass?.includes('S3SinkConnector') && !formik.values.connectorClass?.includes('GcsSinkConnector') && !formik.values.connectorClass?.includes('HttpSinkConnector') && !formik.values.connectorClass?.includes('IcebergSinkConnector') && !formik.values.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') && (
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label={t('Onibex License')}
                      name="onibex_license"
                      onBlur={formik.handleBlur}
                      onChange={formik.handleChange}
                      value={formik.values.onibex_license}
                      error={Boolean(formik.touched.onibex_license && formik.errors.onibex_license)}
                      helperText={formik.touched.onibex_license && formik.errors.onibex_license}
                    />
                  </Grid>
                )}

                {!formik.values.connectorClass?.includes('KustoSinkConnector') && (
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label={formik.values.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? t('Kafka Topic Regex') : t('Topics Regex')}
                      name="topics_regex"
                      value={formik.values.topics_regex}
                      onChange={handleTopicsChange}
                      onBlur={formik.handleBlur}
                      helperText={formik.values.topics ? t('Disabled because Topics is filled') : ''}
                      disabled={Boolean(formik.values.topics)}
                      error={Boolean(formik.errors.topics_regex || (formik.errors && typeof formik.errors === 'string' && formik.errors))}
                    />
                  </Grid>
                )}

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label={formik.values.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector') ? t('Kafka Topic') : t('Topics')}
                    name="topics"
                    placeholder={t("Comma-separated topics (overrides regex)")}
                    value={formik.values.topics}
                    onChange={handleTopicsChange}
                    onBlur={formik.handleBlur}
                    helperText={formik.values.connectorClass?.includes('KustoSinkConnector') ? '' : (formik.values.topics_regex ? t('Disabled because Topics Regex is filled') : '')}
                    disabled={!formik.values.connectorClass?.includes('KustoSinkConnector') && Boolean(formik.values.topics_regex)}
                    error={Boolean(formik.errors.topics || (formik.errors && typeof formik.errors === 'string' && formik.errors))}
                  />
                </Grid>
                {formik.errors && typeof formik.errors === 'string' && (
                  <Grid item xs={12}>
                    <Typography variant="caption" color="error">
                      {formik.errors}
                    </Typography>
                  </Grid>
                )}
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">
                    {t('* You can only use either Topics or Topics Regex, not both.')}
                  </Typography>
                </Grid>
              </Grid>

              {formik.values.connectorClass?.includes('GcsSinkConnector') && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                    {t('GCS Credentials JSON')}
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    minRows={16}
                    maxRows={28}
                    placeholder='{"type": "service_account", ...}'
                    name="gcs.credentialsJson"
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.gcs.credentialsJson}
                    error={Boolean(formik.touched.gcs?.credentialsJson && formik.errors.gcs?.credentialsJson)}
                    helperText={formik.touched.gcs?.credentialsJson && formik.errors.gcs?.credentialsJson}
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
            </Box>
          </Box>
        );
      case 3:
        const isKustoStep3 = formik.values.connectorClass?.includes('KustoSinkConnector');
        const isBigQueryStep3 = formik.values.connectorClass?.includes('BigQuerySinkConnector');
        const isS3Step3 = formik.values.connectorClass?.includes('S3SinkConnector');
        const isGcsStep3 = formik.values.connectorClass?.includes('GcsSinkConnector');
        const isHttpStep3 = formik.values.connectorClass?.includes('HttpSinkConnector');
        const isIcebergStep3 = formik.values.connectorClass?.includes('IcebergSinkConnector');
        const isPgSpStep3 = formik.values.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector');
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 3, color: '#5195c8', textAlign: 'center' }}>
              {t('Step 4: Additional Settings')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
              {t('Configure advanced behavioral settings and performance tuning for your connector.')}
            </Typography>
            <Box sx={{ p: 1 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                    {t('Tasks Max')}
                  </Typography>
                  <TextField
                    sx={{ width: 120 }}
                    type="number"
                    name="tasks_max"
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.tasks_max}
                  />
                </Grid>

                {!isKustoStep3 && !isBigQueryStep3 && !isS3Step3 && !isGcsStep3 && !isHttpStep3 && !isIcebergStep3 && !isPgSpStep3 && (
                  <>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Insert Mode')}
                      </Typography>
                      <TextField
                        sx={{ width: 280 }}
                        select
                        name="insert.mode"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.insert.mode}
                        SelectProps={{ native: true }}
                      >
                        <option value="INSERT">INSERT</option>
                        <option value="UPSERT">UPSERT</option>
                        <option value="UPDATE">UPDATE</option>
                      </TextField>
                    </Grid>

                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('PK Mode')}
                      </Typography>
                      <TextField
                        sx={{ width: 280 }}
                        select
                        name="pk_mode"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pk_mode}
                        SelectProps={{ native: true }}
                      >
                        <option value="record_key">record_key</option>
                        <option value="record_value">record_value</option>
                        <option value="none">none</option>
                      </TextField>
                    </Grid>

                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Auto Create')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="auto_create"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.auto_create}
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
                        sx={{ width: 120 }}
                        select
                        name="auto_evolve"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.auto_evolve}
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
                        sx={{ width: 120 }}
                        select
                        name="delete.enabled"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.delete.enabled}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    {!formik.values.connectorClass?.includes('Hana') && !(formik.values.connectorClass === 'io.confluent.connect.jdbc.JdbcSinkConnector' && formik.values.connectorNameVisual === 'Presto') && (
                      <Grid item xs={12} md={4}>
                        <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                          {t('Max Pool Size')}
                        </Typography>
                        <TextField
                          sx={{ width: 120 }}
                          type="number"
                          name="connection.maximumPoolSize"
                          onBlur={formik.handleBlur}
                          onChange={formik.handleChange}
                          value={formik.values.connection.maximumPoolSize}
                        />
                      </Grid>
                    )}
                    {formik.values.connectorClass?.includes('Hana') && (
                      <>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                            {t('Batch Size')}
                          </Typography>
                          <TextField
                            fullWidth
                            type="number"
                            name="batch_size"
                            onBlur={formik.handleBlur}
                            onChange={formik.handleChange}
                            value={formik.values.batch_size}
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                            {t('Offset Flush Interval (ms)')}
                          </Typography>
                          <TextField
                            fullWidth
                            type="number"
                            name="offset_flush_interval_ms"
                            onBlur={formik.handleBlur}
                            onChange={formik.handleChange}
                            value={formik.values.offset_flush_interval_ms}
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                            {t('Auto Offset Reset')}
                          </Typography>
                          <TextField
                            fullWidth
                            select
                            name="auto_offset_reset"
                            onBlur={formik.handleBlur}
                            onChange={formik.handleChange}
                            value={formik.values.auto_offset_reset}
                            SelectProps={{ native: true }}
                          >
                            <option value="latest">latest</option>
                            <option value="earliest">earliest</option>
                          </TextField>
                        </Grid>
                      </>
                    )}
                    {(formik.values.connectorClass?.includes('Hana') || formik.values.connectorClass?.includes('DataLake') || (formik.values.connectorClass === 'io.confluent.connect.jdbc.JdbcSinkConnector' && formik.values.connectorNameVisual === 'Presto')) && (
                      <Grid item xs={12} sm={4}>
                        <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                          {t('Timestamp Field')}
                        </Typography>
                        <TextField
                          fullWidth
                          placeholder="e.g. event_ts"
                          name="timestamp_field"
                          onBlur={formik.handleBlur}
                          onChange={formik.handleChange}
                          value={formik.values.timestamp_field}
                        />
                      </Grid>
                    )}
                    {!(formik.values.connectorClass === 'io.confluent.connect.jdbc.JdbcSinkConnector' && formik.values.connectorNameVisual === 'Presto') && (
                      <>
                        <Grid item xs={12} md={4}>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                            {t('Idle Timeout')}
                          </Typography>
                          <TextField
                            sx={{ width: 120 }}
                            type="number"
                            name="connection.idleTimeout"
                            onBlur={formik.handleBlur}
                            onChange={formik.handleChange}
                            value={formik.values.connection.idleTimeout}
                          />
                        </Grid>
                        <Grid item xs={12} md={4}>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                            {t('Timeout')}
                          </Typography>
                          <TextField
                            sx={{ width: 120 }}
                            type="number"
                            name="connection.timeout"
                            onBlur={formik.handleBlur}
                            onChange={formik.handleChange}
                            value={formik.values.connection.timeout}
                          />
                        </Grid>
                      </>
                    )}

                    {(formik.values.connectorClass === 'io.confluent.connect.jdbc.JdbcSinkConnector' && formik.values.connectorNameVisual === 'Presto') && (
                      <>
                        <Grid item xs={12} md={4}>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                            {t('Max Poll Records')}
                          </Typography>
                          <TextField
                            sx={{ width: 150 }}
                            type="number"
                            name="presto.maxPollRecords"
                            onBlur={formik.handleBlur}
                            onChange={formik.handleChange}
                            value={formik.values.presto.maxPollRecords}
                          />
                        </Grid>
                        <Grid item xs={12} md={4}>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                            {t('Max Poll Interval (ms)')}
                          </Typography>
                          <TextField
                            sx={{ width: 180 }}
                            type="number"
                            name="presto.maxPollIntervalMs"
                            onBlur={formik.handleBlur}
                            onChange={formik.handleChange}
                            value={formik.values.presto.maxPollIntervalMs}
                          />
                        </Grid>
                        <Grid item xs={12} md={4}>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                            {t('Batch Size')}
                          </Typography>
                          <TextField
                            sx={{ width: 120 }}
                            type="number"
                            name="presto.batchSize"
                            onBlur={formik.handleBlur}
                            onChange={formik.handleChange}
                            value={formik.values.presto.batchSize}
                          />
                        </Grid>
                      </>
                    )}
                  </>
                )}

                {isKustoStep3 && (
                  <>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Flush Size Bytes')}
                      </Typography>
                      <TextField
                        sx={{ width: 200 }}
                        type="number"
                        name="kusto.flushSizeBytes"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.kusto.flushSizeBytes}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Flush Interval (ms)')}
                      </Typography>
                      <TextField
                        sx={{ width: 200 }}
                        type="number"
                        name="kusto.flushIntervalMs"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.kusto.flushIntervalMs}
                      />
                    </Grid>
                  </>
                )}

                {isBigQueryStep3 && (
                  <>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Sanitize Topics')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="bigquery.sanitizeTopics"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.bigquery.sanitizeTopics}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Sanitize Field Names')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="bigquery.sanitizeFieldNames"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.bigquery.sanitizeFieldNames}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Auto Create Tables')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="bigquery.autoCreateTables"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.bigquery.autoCreateTables}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Allow New BigQuery Fields')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="bigquery.allowNewBigQueryFields"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.bigquery.allowNewBigQueryFields}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Upsert Enabled')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="bigquery.upsertEnabled"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.bigquery.upsertEnabled}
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
                        sx={{ width: 120 }}
                        select
                        name="bigquery.deleteEnabled"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.bigquery.deleteEnabled}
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
                        name="timestamp_field"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.timestamp_field}
                      />
                    </Grid>
                  </>
                )}

                {isS3Step3 && (
                  <>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Format Class')}
                      </Typography>
                      <TextField
                        sx={{ width: 300 }}
                        select
                        name="s3.formatClass"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.s3.formatClass}
                        SelectProps={{ native: true }}
                      >
                        <option value="io.confluent.connect.s3.format.json.JsonFormat">JSON</option>
                        <option value="io.confluent.connect.s3.format.avro.AvroFormat">AVRO</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Flush Size')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        type="number"
                        name="s3.flushSize"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.s3.flushSize}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Rotate Schedule Interval (ms)')}
                      </Typography>
                      <TextField
                        sx={{ width: 200 }}
                        type="number"
                        name="s3.rotateScheduleIntervalMs"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.s3.rotateScheduleIntervalMs}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Schema Compatibility')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="s3.schemaCompatibility"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.s3.schemaCompatibility}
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

                {isGcsStep3 && (
                  <>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('File Name Template')}
                      </Typography>
                      <TextField
                        sx={{ width: 300 }}
                        name="gcs.fileNameTemplate"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.gcs.fileNameTemplate}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Compression Type')}
                      </Typography>
                      <TextField
                        sx={{ width: 200 }}
                        select
                        name="gcs.compressionType"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.gcs.compressionType}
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
                        {t('Max Records')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        type="number"
                        name="gcs.maxRecords"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.gcs.maxRecords}
                      />
                    </Grid>
                  </>
                )}

                {isHttpStep3 && (
                  <>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Batching Enabled')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="http.batchingEnabled"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.http.batchingEnabled}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Max Retries')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        type="number"
                        name="http.maxRetries"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.http.maxRetries}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Retry Backoff (ms)')}
                      </Typography>
                      <TextField
                        sx={{ width: 150 }}
                        type="number"
                        name="http.retryBackoffMs"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.http.retryBackoffMs}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Periodic Executor Enabled')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="http.periodicExecutorEnabled"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.http.periodicExecutorEnabled}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Value Converter Schemas Enable')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="http.valueConverterSchemasEnable"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.http.valueConverterSchemasEnable}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                  </>
                )}

                {isIcebergStep3 && (
                  <>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Tables Auto Create Enabled')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="iceberg.autoCreateEnabled"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.autoCreateEnabled}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Tables Evolve Schema Enabled')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="iceberg.evolveSchemaEnabled"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.evolveSchemaEnabled}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('S3 Path Style Access')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="iceberg.s3PathStyleAccess"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.s3PathStyleAccess}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Commit Interval (ms)')}
                      </Typography>
                      <TextField
                        sx={{ width: 150 }}
                        type="number"
                        name="iceberg.commitIntervalMs"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.commitIntervalMs}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Commit Timeout (ms)')}
                      </Typography>
                      <TextField
                        sx={{ width: 150 }}
                        type="number"
                        name="iceberg.commitTimeoutMs"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.commitTimeoutMs}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('IBM IAM Token Refresh (ms)')}
                      </Typography>
                      <TextField
                        sx={{ width: 150 }}
                        type="number"
                        name="iceberg.ibmIamTokenRefreshMs"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.iceberg.ibmIamTokenRefreshMs}
                      />
                    </Grid>
                  </>
                )}

                {isPgSpStep3 && (
                  <>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Debezium Snapshot Mode')}
                      </Typography>
                      <TextField
                        sx={{ width: 220 }}
                        select
                        name="pgsp.debeziumSnapshotMode"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.debeziumSnapshotMode}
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
                        {t('Debezium Slot Drop On Stop')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="pgsp.debeziumSlotDropOnStop"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.debeziumSlotDropOnStop}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Stored Procedures Execution Delay (s)')}
                      </Typography>
                      <TextField
                        sx={{ width: 150 }}
                        type="number"
                        name="pgsp.storedProceduresExecutionDelaySeconds"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.storedProceduresExecutionDelaySeconds}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Stored Procedures Delete Enabled')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="pgsp.storedProceduresDeleteEnabled"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.storedProceduresDeleteEnabled}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Stored Procedures Delete Names')}
                      </Typography>
                      <TextField
                        fullWidth
                        name="pgsp.storedProceduresDeleteNames"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.storedProceduresDeleteNames}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Stored Procedures Delete Fields')}
                      </Typography>
                      <TextField
                        fullWidth
                        name="pgsp.storedProceduresDeleteFields"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.storedProceduresDeleteFields}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Confluent Custom Schema Registry Auto')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="pgsp.confluentCustomSchemaRegistryAuto"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.confluentCustomSchemaRegistryAuto}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Key Converter Schemas Enable')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="pgsp.keyConverterSchemasEnable"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.keyConverterSchemasEnable}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" sx={{ display: 'block', mb: 0.5, color: 'text.secondary', fontWeight: 'bold' }}>
                        {t('Value Converter Schemas Enable')}
                      </Typography>
                      <TextField
                        sx={{ width: 120 }}
                        select
                        name="pgsp.valueConverterSchemasEnable"
                        onBlur={formik.handleBlur}
                        onChange={formik.handleChange}
                        value={formik.values.pgsp.valueConverterSchemasEnable}
                        SelectProps={{ native: true }}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </TextField>
                    </Grid>
                  </>
                )}
              </Grid>
            </Box>
          </Box>
        );
      case 4:
        const jdbcVisualConnectors = {
          'SQL Server': { name: 'SQL Server', logo: '/static/connectors/sqlserver.png' },
          'PostgreSQL': { name: 'PostgreSQL', logo: '/static/connectors/postgresql.png' },
          'Presto': { name: 'Presto', logo: '/static/connectors/presto.png' },
        };
        const selectedConnector = formik.values.connectorClass === 'io.confluent.connect.jdbc.JdbcSinkConnector'
          ? (jdbcVisualConnectors[formik.values.connectorNameVisual] || connectorMapping[formik.values.connectorClass] || {})
          : (connectorMapping[formik.values.connectorClass] || {});
        const selectedSecret = kafkaSecrets.find(s => s.id === formik.values.kafkaSecretId) || {};
        const isKustoReview = formik.values.connectorClass?.includes('KustoSinkConnector');
        const isBigQueryReview = formik.values.connectorClass?.includes('BigQuerySinkConnector');
        const isS3Review = formik.values.connectorClass?.includes('S3SinkConnector');
        const isGcsReview = formik.values.connectorClass?.includes('GcsSinkConnector');
        const isHttpReview = formik.values.connectorClass?.includes('HttpSinkConnector');
        const isIcebergReview = formik.values.connectorClass?.includes('IcebergSinkConnector');
        const isPgSpReview = formik.values.connectorClass?.includes('PostgresqlStoredProcedureSourceConnector');
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 3, color: '#5195c8', textAlign: 'center' }}>
              {t('Step 4: Configurations Review')}
            </Typography>
            <Stack spacing={3}>
              <Card variant="outlined" sx={{ p: 2, borderLeft: '4px solid #5195c8' }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>{t('Connector Type')}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <img src={selectedConnector.logo} alt="" style={{ width: 48, height: 'auto', maxHeight: 48, objectFit: 'contain' }} />
                  <Typography variant="h6">{selectedConnector.name}</Typography>
                </Box>
              </Card>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Box sx={{ p: 2, borderRadius: 1, border: '1px solid #e5e7eb', height: '100%' }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>{t('General Information')}</Typography>
                    <Typography variant="body1"><strong>{t('Name')}:</strong> {formik.values.name}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Box sx={{ p: 2, borderRadius: 1, border: '1px solid #e5e7eb', height: '100%' }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>{t('Kafka Secret')}</Typography>
                    <Typography variant="body1"><strong>{t('Selected')}:</strong> {selectedSecret.displayName || selectedSecret.secretName || t('None')}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ p: 2, borderRadius: 1, border: '1px solid #e5e7eb' }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>{t('Connection Summary')}</Typography>
                    <Grid container spacing={1}>
                      {isKustoReview ? (
                        <>
                          <Grid item xs={6}><Typography variant="body2"><strong>Ingestion URL:</strong> {formik.values.kusto.ingestionUrl}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Query URL:</strong> {formik.values.kusto.queryUrl}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>AAD App ID:</strong> {formik.values.kusto.aadAuthAppId}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>AAD Authority:</strong> {formik.values.kusto.aadAuthAuthority}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Database:</strong> {formik.values.kusto.db}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Table:</strong> {formik.values.kusto.table}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Flush Size Bytes:</strong> {formik.values.kusto.flushSizeBytes}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Flush Interval (ms):</strong> {formik.values.kusto.flushIntervalMs}</Typography></Grid>
                        </>
                      ) : isBigQueryReview ? (
                        <>
                          <Grid item xs={6}><Typography variant="body2"><strong>Project:</strong> {formik.values.bigquery.project}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Default Dataset:</strong> {formik.values.bigquery.defaultDataset}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Keyfile:</strong> {formik.values.bigquery.keyfile ? '***' : ''}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Kafka Key Field Name:</strong> {formik.values.bigquery.kafkaKeyFieldName}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Sanitize Topics:</strong> {formik.values.bigquery.sanitizeTopics}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Sanitize Field Names:</strong> {formik.values.bigquery.sanitizeFieldNames}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Auto Create Tables:</strong> {formik.values.bigquery.autoCreateTables}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Allow New BigQuery Fields:</strong> {formik.values.bigquery.allowNewBigQueryFields}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Upsert Enabled:</strong> {formik.values.bigquery.upsertEnabled}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Delete Enabled:</strong> {formik.values.bigquery.deleteEnabled}</Typography></Grid>
                        </>
                      ) : isS3Review ? (
                        <>
                          <Grid item xs={6}><Typography variant="body2"><strong>Bucket Name:</strong> {formik.values.s3.bucketName}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Region:</strong> {formik.values.s3.region}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Access Key ID:</strong> {formik.values.s3.accessKeyId}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Secret Access Key:</strong> {formik.values.s3.secretAccessKey ? '***' : ''}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Format Class:</strong> {formik.values.s3.formatClass}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Flush Size:</strong> {formik.values.s3.flushSize}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Rotate Schedule Interval (ms):</strong> {formik.values.s3.rotateScheduleIntervalMs}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Schema Compatibility:</strong> {formik.values.s3.schemaCompatibility}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Storage Class:</strong> {formik.values.s3.storageClass}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Partitioner Class:</strong> {formik.values.s3.partitionerClass}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Timezone:</strong> {formik.values.s3.timezone}</Typography></Grid>
                        </>
                      ) : isGcsReview ? (
                        <>
                          <Grid item xs={6}><Typography variant="body2"><strong>Bucket Name:</strong> {formik.values.gcs.bucketName}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Credentials JSON:</strong> {formik.values.gcs.credentialsJson ? '***' : ''}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>File Name Template:</strong> {formik.values.gcs.fileNameTemplate}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Compression Type:</strong> {formik.values.gcs.compressionType}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Max Records:</strong> {formik.values.gcs.maxRecords}</Typography></Grid>
                        </>
                      ) : isHttpReview ? (
                        <>
                          <Grid item xs={6}><Typography variant="body2"><strong>HTTP URL:</strong> {formik.values.http.url}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Wrap Payload Field:</strong> {formik.values.http.wrapPayloadField}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Authorization Type:</strong> {formik.values.http.authorizationType}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>OAuth2 Access Token URL:</strong> {formik.values.http.oauth2AccessTokenUrl}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>OAuth2 Client ID:</strong> {formik.values.http.oauth2ClientId}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>OAuth2 Client Secret:</strong> {formik.values.http.oauth2ClientSecret ? '***' : ''}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>OAuth2 Client Scope:</strong> {formik.values.http.oauth2ClientScope}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Batching Enabled:</strong> {formik.values.http.batchingEnabled}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Max Retries:</strong> {formik.values.http.maxRetries}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Retry Backoff (ms):</strong> {formik.values.http.retryBackoffMs}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Periodic Executor Enabled:</strong> {formik.values.http.periodicExecutorEnabled}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Value Converter Schemas Enable:</strong> {formik.values.http.valueConverterSchemasEnable}</Typography></Grid>
                        </>
                      ) : isIcebergReview ? (
                        <>
                          <Grid item xs={6}><Typography variant="body2"><strong>Iceberg Tables:</strong> {formik.values.iceberg.tables}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Catalog:</strong> {formik.values.iceberg.catalog}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Catalog Type:</strong> {formik.values.iceberg.catalogType}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Catalog URI:</strong> {formik.values.iceberg.uri}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Warehouse:</strong> {formik.values.iceberg.warehouse}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>S3 Endpoint:</strong> {formik.values.iceberg.s3Endpoint}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Client Region:</strong> {formik.values.iceberg.clientRegion}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Account Id Header:</strong> {formik.values.iceberg.headerAccountId}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>IBM IAM API Key:</strong> {formik.values.iceberg.ibmIamApiKey ? '***' : ''}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>S3 Access Key ID:</strong> {formik.values.iceberg.s3AccessKeyId}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>S3 Secret Access Key:</strong> {formik.values.iceberg.s3SecretAccessKey ? '***' : ''}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Tables Auto Create Enabled:</strong> {formik.values.iceberg.autoCreateEnabled}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Tables Evolve Schema Enabled:</strong> {formik.values.iceberg.evolveSchemaEnabled}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Commit Interval (ms):</strong> {formik.values.iceberg.commitIntervalMs}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Commit Timeout (ms):</strong> {formik.values.iceberg.commitTimeoutMs}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>IBM IAM Token Refresh (ms):</strong> {formik.values.iceberg.ibmIamTokenRefreshMs}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>S3 Path Style Access:</strong> {formik.values.iceberg.s3PathStyleAccess}</Typography></Grid>
                        </>
                      ) : isPgSpReview ? (
                        <>
                          <Grid item xs={6}><Typography variant="body2"><strong>DB Hostname:</strong> {formik.values.pgsp.dbHostname}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>DB Port:</strong> {formik.values.pgsp.dbPort}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>DB Database:</strong> {formik.values.pgsp.dbDatabase}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>DB Username:</strong> {formik.values.pgsp.dbUsername}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>DB Password:</strong> {formik.values.pgsp.dbPassword ? '***' : ''}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>DB SSL Mode:</strong> {formik.values.pgsp.dbSslMode}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Debezium Server Name:</strong> {formik.values.pgsp.debeziumServerName}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Debezium Server ID:</strong> {formik.values.pgsp.debeziumServerId}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Debezium Plugin Name:</strong> {formik.values.pgsp.debeziumPluginName}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Debezium Slot Name:</strong> {formik.values.pgsp.debeziumSlotName}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Debezium Slot Drop On Stop:</strong> {formik.values.pgsp.debeziumSlotDropOnStop}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Debezium Schema Include List:</strong> {formik.values.pgsp.debeziumSchemaIncludeList}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Debezium Table Include List:</strong> {formik.values.pgsp.debeziumTableIncludeList}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Debezium Snapshot Mode:</strong> {formik.values.pgsp.debeziumSnapshotMode}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Stored Procedures Names:</strong> {formik.values.pgsp.storedProceduresNames}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Stored Procedures Execution Delay (s):</strong> {formik.values.pgsp.storedProceduresExecutionDelaySeconds}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Stored Procedures Delete Enabled:</strong> {formik.values.pgsp.storedProceduresDeleteEnabled}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Stored Procedures Delete Names:</strong> {formik.values.pgsp.storedProceduresDeleteNames}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Stored Procedures Delete Fields:</strong> {formik.values.pgsp.storedProceduresDeleteFields}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Confluent Custom Schema Registry Auto:</strong> {formik.values.pgsp.confluentCustomSchemaRegistryAuto}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Key Converter Schemas Enable:</strong> {formik.values.pgsp.keyConverterSchemasEnable}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Value Converter Schemas Enable:</strong> {formik.values.pgsp.valueConverterSchemasEnable}</Typography></Grid>
                        </>
                      ) : formik.values.connectorClass === 'com.onibex.connect.datalake.jdbc.OnibexDataLakeSinkConnector' ? (
                        <>
                          <Grid item xs={6}><Typography variant="body2"><strong>{t('Host')}:</strong> {formik.values.connection.host_name}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>{t('Catalog')}:</strong> {formik.values.connection.ConnCatalog}</Typography></Grid>
                        </>
                      ) : formik.values.connectorClass === 'io.confluent.connect.jdbc.JdbcSinkConnector' && formik.values.connectorNameVisual === 'Presto' ? (
                        <>
                          <Grid item xs={12}><Typography variant="body2"><strong>{t('JDBC URL')}:</strong> {formik.values.connection.url}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Max Poll Records:</strong> {formik.values.presto.maxPollRecords}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Max Poll Interval (ms):</strong> {formik.values.presto.maxPollIntervalMs}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>Batch Size:</strong> {formik.values.presto.batchSize}</Typography></Grid>
                        </>
                      ) : (
                        <Grid item xs={12}><Typography variant="body2"><strong>{t('JDBC URL')}:</strong> {formik.values.connection.url}</Typography></Grid>
                      )}
                      <Grid item xs={6}><Typography variant="body2"><strong>{t('Topics')}:</strong> {formik.values.topics || formik.values.topics_regex}</Typography></Grid>
                      {!isKustoReview && !isBigQueryReview && !isS3Review && !isGcsReview && !isHttpReview && !isIcebergReview && !isPgSpReview && (
                        <>
                          <Grid item xs={6}><Typography variant="body2"><strong>{t('Mode')}:</strong> {formik.values.insert.mode}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2"><strong>{t('Delete')}:</strong> {formik.values.delete.enabled}</Typography></Grid>
                        </>
                      )}
                    </Grid>
                  </Box>
                </Grid>
              </Grid>

              <Card variant="outlined" sx={{ p: 2, borderLeft: '4px solid #5195c8' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, flexWrap: 'wrap', gap: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary">{t('Full Configuration (JSON)')}</Typography>
                  <Button size="small" variant="outlined" onClick={handleResetConfigJson}>
                    {t('Reset to generated config')}
                  </Button>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {t('Review the configuration that will be sent to Kafka Connect. You can edit it to add or override advanced properties before creating the connector.')}
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  minRows={16}
                  maxRows={40}
                  value={configJsonText}
                  onChange={(e) => handleConfigJsonChange(e.target.value)}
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
              </Card>
            </Stack>
          </Box>
        );
      default:
        return 'Unknown step';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Card sx={{
        p: { xs: 2, md: 4 },
        borderRadius: 3,
        boxShadow: 24,
        flexGrow: 1,
      }}>
        <Scrollbar
          sx={{
            height: '100%',
            '& .simplebar-content': {
              height: '100%',
            },
            mb: 4
          }}
        >
          <Stepper
            activeStep={activeStep}
            orientation={stepperOrientation}
            sx={{ mb: 2 }}
          >
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel StepIconComponent={ColorlibStepIcon}>
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Scrollbar>

        <Typography
          component={'div'}
          sx={{ mt: 2, mb: 1 }}
        >
          {renderStepContent(activeStep)}
        </Typography>

        <Box sx={{
          display: 'flex',
          flexDirection: 'row',
          pt: 4,
          borderTop: '1px solid #e5e7eb',
          mt: 4
        }}>
          <Button
            variant='contained'
            color='error'
            onClick={() => router.back()}
            sx={{ mr: 1 }}
          >
            {t('Cancel')}
          </Button>

          <Box sx={{ flex: '1 1 auto' }} />

          <Button
            color="inherit"
            disabled={activeStep === 0 || isSubmitting}
            onClick={handleBack}
            sx={{ mr: 1 }}
          >
            {t('Prev')}
          </Button>

          <Button
            variant='contained'
            type="submit"
            disabled={isSubmitting || (activeStep === steps.length - 1 && Boolean(configJsonError))}
            color="primary"
            onClick={formik.handleSubmit}
          >
            {activeStep === steps.length - 1 ? t('Finish') : t('Next')}
          </Button>
        </Box>
      </Card>
    </Container>
  );
};
