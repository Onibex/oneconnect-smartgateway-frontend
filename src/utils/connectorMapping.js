/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
export const connectorMapping = {
    "com.onibex.connect.datalake.jdbc.OnibexSnowflakeSinkConnector": {
        name: "Snowflake",
        logo: "/static/connectors/snowflake.png"
    },
    "com.onibex.connect.databricks.jdbc.OnibexDataLakeSinkConnector": {
        name: "Databricks",
        logo: "/static/connectors/databricks.png"
    },
    //"com.onibex.connect.clickhouse.jdbc.OnibexClickhouseSinkConnector": {
    //    name: "Clickhouse",
    //    logo: "/static/connectors/clickhouse.png"
    //},
    "com.onibex.connect.hana.jdbc.OnibexHanaSinkConnector": {
        name: "Hana",
        logo: "/static/connectors/hana.png"
    },
    // --- Nuevos conectores agregados ---
    "io.confluent.connect.jdbc.JdbcSinkConnector": {
        name: "SQL Server",
        logo: ""
    },
    "io.confluent.connect.jdbc.JdbcSinkConnector": {
        name: "PostgreSQL",
        logo: ""
    },
    "com.onibex.connect.db2.jdbc.Db2SinkConnector": {
        name: "DB2",
        logo: "/static/connectors/db2.png"
    },
    "com.wepay.kafka.connect.bigquery.BigQuerySinkConnector": {
        name: "BigQuery",
        logo: "/static/connectors/bigquery.png"
    },
    "io.confluent.connect.s3.S3SinkConnector": {
        name: "Amazon S3",
        logo: "/static/connectors/bucket.png"
    },
    "io.aiven.kafka.connect.gcs.GcsSinkConnector": {
        name: "Google Cloud Storage",
        logo: "/static/connectors/googlecloudstorage.png"
    },
    "io.aiven.kafka.connect.http.HttpSinkConnector": {
        name: "HTTP",
        logo: "/static/connectors/http.png"
    },
    "com.microsoft.azure.kusto.kafka.connect.sink.KustoSinkConnector": {
        name: "Microsoft Fabric",
        logo: "/static/connectors/fabric.png"
    },
    "org.apache.iceberg.connect.IcebergSinkConnector": {
        name: "Iceberg",
        logo: "/static/connectors/iceberg.png"
    },
    "com.connector.postgresql.connector.PostgresqlStoredProcedureSourceConnector": {
        name: "PostgreSQL Stored Procedure",
        logo: "/static/connectors/postgresql.png"
    }
};