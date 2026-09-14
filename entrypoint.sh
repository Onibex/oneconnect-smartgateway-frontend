#!/bin/sh
# SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
# Copyright (c) 2026 Onibex, LLC. All rights reserved.
#
# Part of OneConnect, Powered by Apache Kafka.
# Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
# Commercial licenses: contact@onibex.com — see LICENSE.md.

echo "=== Restoring original files with placeholders ==="
# Restaurar archivos originales (con placeholders intactos)
if [ -d "/app/.next/static-original" ]; then
  rm -rf /app/.next/static
  cp -r /app/.next/static-original /app/.next/static
  echo "  Restored .next/static"
fi
if [ -d "/app/.next/server-original" ]; then
  rm -rf /app/.next/server
  cp -r /app/.next/server-original /app/.next/server
  echo "  Restored .next/server"
fi
if [ -f "/app/server.js.original" ]; then
  cp /app/server.js.original /app/server.js
  echo "  Restored server.js"
fi
echo ""
echo "=== Injecting runtime environment variables ==="
replace_var() {
  VAR_NAME=$1
  VAR_VALUE=$(eval echo \$$VAR_NAME)
  PLACEHOLDER="__${VAR_NAME}__"
  if [ -z "$VAR_VALUE" ]; then
    echo "  WARNING: $VAR_NAME is not set, skipping"
    return
  fi
  echo "  $VAR_NAME = $VAR_VALUE"
  find /app -type f \( -name "*.js" -o -name "*.json" \) -not -path "*-original*" | while read file; do
    if grep -q "$PLACEHOLDER" "$file" 2>/dev/null; then
      sed -i "s|${PLACEHOLDER}|${VAR_VALUE}|g" "$file"
    fi
  done
}
replace_var "NEXT_PUBLIC_API_BASE"
replace_var "NEXT_PUBLIC_AUTH_PATH_API_BASE"
replace_var "NEXT_PUBLIC_WORKSPACE_PATH_API_BASE"
replace_var "NEXT_PUBLIC_WORKSPACE_ID_PATH_API_BASE"
replace_var "NEXT_PUBLIC_LOGS_PATH_API_BASE"
replace_var "NEXT_PUBLIC_SMTP_ENABLED"
replace_var "NEXT_PUBLIC_ENABLE_WORKSPACE_CREATION"
replace_var "NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE"
replace_var "NEXT_PUBLIC_KRM_PATH_API"
replace_var "NEXT_PUBLIC_DSH_SNAPSHOTS_PATH_API"
replace_var "NEXT_PUBLIC_DSH_LICENSE_PATH_API"
replace_var "NEXT_PUBLIC_CONNECTOR_LICENSE_PATH_API"
replace_var "NEXT_PUBLIC_SAP_OTEL_BRIDGE_PATH_API"
echo ""
echo "=== Verifying ==="
REMAINING=$(grep -r "__NEXT_PUBLIC_" /app/.next/static/ /app/.next/server/ 2>/dev/null | grep -v "original" | wc -l)
echo "Remaining placeholders: $REMAINING"
if [ "$REMAINING" -gt "0" ]; then
  echo "WARNING: Some placeholders not replaced:"
  grep -r "__NEXT_PUBLIC_" /app/.next/static/ /app/.next/server/ 2>/dev/null | grep -v "original" | head -5
fi
echo ""
echo "=== Starting server ==="
exec node server.js