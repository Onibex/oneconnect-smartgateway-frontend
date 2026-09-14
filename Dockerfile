# SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
# Copyright (c) 2026 Onibex, LLC. All rights reserved.
# 
# Part of OneConnect, Powered by Apache Kafka.
# Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
# Commercial licenses: contact@onibex.com — see LICENSE.md.
# ETAPA 1: DEPENDENCIAS
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN apk add --no-cache libc6-compat
RUN npm ci --legacy-peer-deps

# ETAPA 2: BUILDER
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN rm -f .env .env.local .env.production .env.development

ENV NEXT_PUBLIC_API_BASE="__PLACEHOLDER_NEXT_PUBLIC_API_BASE__"
ENV NEXT_PUBLIC_AUTH_PATH_API_BASE="__PLACEHOLDER_NEXT_PUBLIC_AUTH_PATH_API_BASE__"
ENV NEXT_PUBLIC_WORKSPACE_PATH_API_BASE="__PLACEHOLDER_NEXT_PUBLIC_WORKSPACE_PATH_API_BASE__"
ENV NEXT_PUBLIC_WORKSPACE_ID_PATH_API_BASE="__PLACEHOLDER_NEXT_PUBLIC_WORKSPACE_ID_PATH_API_BASE__"
ENV NEXT_PUBLIC_LOGS_PATH_API_BASE="__PLACEHOLDER_NEXT_PUBLIC_LOGS_PATH_API_BASE__"
ENV NEXT_PUBLIC_SMTP_ENABLED="true"
ENV NEXT_PUBLIC_ENABLE_WORKSPACE_CREATION="true"
ENV NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE="__PLACEHOLDER_NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE__"
ENV NEXT_PUBLIC_KRM_PATH_API="__PLACEHOLDER_NEXT_PUBLIC_KRM_PATH_API__"
ENV NEXT_PUBLIC_DSH_SNAPSHOTS_PATH_API="__PLACEHOLDER_NEXT_PUBLIC_DSH_SNAPSHOTS_PATH_API__"
ENV NEXT_PUBLIC_DSH_LICENSE_PATH_API="__PLACEHOLDER_NEXT_PUBLIC_DSH_LICENSE_PATH_API__"
ENV NEXT_PUBLIC_CONNECTOR_LICENSE_PATH_API="__PLACEHOLDER_NEXT_PUBLIC_CONNECTOR_LICENSE_PATH_API__"
ENV NEXT_PUBLIC_SAP_OTEL_BRIDGE_PATH_API="__PLACEHOLDER_NEXT_PUBLIC_SAP_OTEL_BRIDGE_PATH_API__"
ENV NEXT_PUBLIC_ZOHO_SALESIQ_ID="__PLACEHOLDER_NEXT_PUBLIC_ZOHO_SALESIQ_ID__"

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS="--max-old-space-size=4096"

RUN npm run build

# ETAPA 3: RUNNER
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN apk update && apk upgrade --no-cache

COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./
COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

RUN chmod -R a+rw /app/.next

RUN printf '#!/bin/sh\n\
set -e\n\
echo "==> Reemplazando variables de entorno en runtime..."\n\
find /app/.next -type f \\( -name "*.js" -o -name "*.json" \\) | while read file; do\n\
  sed -i \\\n\
    -e "s|__PLACEHOLDER_NEXT_PUBLIC_API_BASE__|${NEXT_PUBLIC_API_BASE}|g" \\\n\
    -e "s|__PLACEHOLDER_NEXT_PUBLIC_AUTH_PATH_API_BASE__|${NEXT_PUBLIC_AUTH_PATH_API_BASE}|g" \\\n\
    -e "s|__PLACEHOLDER_NEXT_PUBLIC_WORKSPACE_PATH_API_BASE__|${NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}|g" \\\n\
    -e "s|__PLACEHOLDER_NEXT_PUBLIC_WORKSPACE_ID_PATH_API_BASE__|${NEXT_PUBLIC_WORKSPACE_ID_PATH_API_BASE}|g" \\\n\
    -e "s|__PLACEHOLDER_NEXT_PUBLIC_LOGS_PATH_API_BASE__|${NEXT_PUBLIC_LOGS_PATH_API_BASE}|g" \\\n\
    -e "s|__PLACEHOLDER_NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE__|${NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}|g" \\\n\
    -e "s|__PLACEHOLDER_NEXT_PUBLIC_KRM_PATH_API__|${NEXT_PUBLIC_KRM_PATH_API}|g" \\\n\
    -e "s|__PLACEHOLDER_NEXT_PUBLIC_DSH_SNAPSHOTS_PATH_API__|${NEXT_PUBLIC_DSH_SNAPSHOTS_PATH_API}|g" \\\n\
    -e "s|__PLACEHOLDER_NEXT_PUBLIC_DSH_LICENSE_PATH_API__|${NEXT_PUBLIC_DSH_LICENSE_PATH_API}|g" \\\n\
    -e "s|__PLACEHOLDER_NEXT_PUBLIC_CONNECTOR_LICENSE_PATH_API__|${NEXT_PUBLIC_CONNECTOR_LICENSE_PATH_API}|g" \\\n\
    -e "s|__PLACEHOLDER_NEXT_PUBLIC_SAP_OTEL_BRIDGE_PATH_API__|${NEXT_PUBLIC_SAP_OTEL_BRIDGE_PATH_API}|g" \\\n\
    -e "s|__PLACEHOLDER_NEXT_PUBLIC_ZOHO_SALESIQ_ID__|${NEXT_PUBLIC_ZOHO_SALESIQ_ID}|g" \\\n\
    "$file"\n\
done\n\
echo "==> Reemplazo completado. Iniciando servidor..."\n\
exec "$@"\n' > /app/entrypoint.sh

RUN chmod +x /app/entrypoint.sh && sed -i 's/\r$//' /app/entrypoint.sh

RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx \
           /usr/local/lib/node_modules/corepack /usr/local/bin/corepack

EXPOSE 5050
ENV PORT=5050
ENV HOSTNAME="0.0.0.0"

ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["node", "server.js"]