# OneConnect, Powered by Apache Kafka — integration dashboard for SAP data

**OneConnect** is a Next.js / React dashboard for managing **SAP-to-Apache
Kafka** data integration: workspaces, Kafka Connect connectors, schema
registries, logs, and traceability for B2B e-commerce and SAP data sync
scenarios.

<!-- Suggested GitHub topics: sap, sap-integration, kafka, apache-kafka, idoc,
     sap-btp, event-driven, nextjs, react, schema-registry, apicurio,
     b2b-ecommerce, kafka-connect -->

> Maintained by the [Onibex](https://onibex.com) team. OneConnect is the
> operator UI for our SAP↔[Apache Kafka](https://kafka.apache.org/) bridge:
> create workspaces, wire up Kafka Connect connectors, and monitor the data
> flowing between SAP environments and downstream systems.

---

## What it does

- **SAP Links** — create and configure a data-sync sap links per SAP
  environment, targeting a Kafka deployment (Confluent Cloud, Confluent
  Platform, or any Kafka-compatible cluster) and its schema registry.
- **Connectors** — add and manage Kafka Connect sink/source connectors for
  targets such as PostgreSQL, SQL Server, Snowflake, BigQuery, Databricks,
  Amazon S3, Google Cloud Storage, ClickHouse, DB2, SAP HANA, Apache Iceberg
  and Presto.
- **SAP bridge onboarding** — guided setup for connecting a SAP environment
  (IDoc-based data sources) into a workspace.
- **Logs & traceability** — filterable log viewer (producer / consumer / SAP
  sources) with Excel export, and a traceability module for tracking records
  end-to-end.
- **Multi-user administration** — customer and user management, role-based
  access, and per-workspace configuration.

---

## Prerequisites

- [Node.js 20+](https://nodejs.org/)
- A running instance of the OneConnect backend API (not included in this
  repository) — see [Configuration](#configuration) below.

## Getting started

```bash
npm install
npm run dev
```

The dev server starts on <http://localhost:2001>, reading configuration from
[`src/.env/.env.development`](src/.env/.env.development).

### Docker

```bash
docker-compose build
docker-compose up -d
```

See [`docker-compose.yml`](docker-compose.yml) — it builds the image locally
from the [`Dockerfile`](Dockerfile) and injects environment variables at
container start via [`entrypoint.sh`](entrypoint.sh), so the same image can be
pointed at any backend without rebuilding.

## Configuration

All configuration is environment-based (`NEXT_PUBLIC_*` variables). The two
checked-in files are templates — point `NEXT_PUBLIC_API_BASE` at your own
backend instance:

| File | Purpose |
|---|---|
| `src/.env/.env.development` | Local development defaults |
| `src/.env/.env.production` | Production build defaults (placeholders get replaced at container start) |

Key variables:

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_BASE` | Base URL of the OneConnect backend API |
| `NEXT_PUBLIC_AUTH_PATH_API_BASE` | Auth service path |
| `NEXT_PUBLIC_WORKSPACE_PATH_API_BASE` | Workspace/builder service path |
| `NEXT_PUBLIC_LOGS_PATH_API_BASE` | Logs service path |
| `NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE` | License manager service path |
| `NEXT_PUBLIC_KRM_PATH_API` | Kafka row metrics service path |
| `NEXT_PUBLIC_SMTP_ENABLED` | Enables email notifications and user-creation emails |
| `NEXT_PUBLIC_ENABLE_WORKSPACE_CREATION` | Toggles the "new workspace" flow |
| `NEXT_PUBLIC_ZOHO_SALESIQ_ID` | Zoho SalesIQ widget code; leave empty to disable the support chat widget |

The backend API these variables point to is a separate service and is not
part of this repository.

## Documentation

See the OneConnect documentation hub: https://github.com/Onibex/oneconnect-docs

---

## License

Copyright (c) 2026 Onibex, LLC. All rights reserved.

This repository is **source-available** under [LICENSE.md](LICENSE.md). You
may use it under **either** of two licenses, at your option: **PolyForm
Strict 1.0.0** (any noncommercial use; no distribution or derivative works)
or **PolyForm Free Trial 1.0.0** (evaluate for your business for up to 32
consecutive days). It is not an open-source license.

- **Commercial / production use:** requires a commercial license — see
  [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md) · `contact@onibex.com`.
- **Third-party packages** this application depends on keep their own
  licenses; the Onibex license covers only Onibex's own material. See
  [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and [NOTICE](NOTICE).

---

Apache Kafka and the Kafka logo are trademarks of the Apache Software
Foundation. CONFLUENT is a registered trademark of Confluent, Inc. SAP and
SAP BTP are trademarks of SAP SE. Onibex is an independent product and is
not endorsed by or affiliated with the Apache Software Foundation,
Confluent, Inc., or SAP SE. References to these products describe optional
integration targets only.

_Keywords: SAP integration, Apache Kafka, IDoc, B2B e-commerce, Kafka
Connect, schema registry, event-driven architecture, Next.js dashboard._
