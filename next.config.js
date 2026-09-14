/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
/** @type {import('next').NextConfig} */
var url = 'http://localhost:2001';

const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  images: {
    loader: 'imgix',
    path: url,
  },
  env: {
    NEXT_PUBLIC_SMTP_ENABLED: process.env.NEXT_PUBLIC_SMTP_ENABLED || 'true',
    NEXT_PUBLIC_ENABLE_WORKSPACE_CREATION: process.env.NEXT_PUBLIC_ENABLE_WORKSPACE_CREATION || 'true',
    NEXT_PUBLIC_FRONTEND_VERSION: process.env.NEXT_PUBLIC_FRONTEND_VERSION || 'v2.9.7',
    NEXT_PUBLIC_LEARN_URL: process.env.NEXT_PUBLIC_LEARN_URL || 'https://github.com/Onibex/oneconnect-docs/tree/main/Smart_Gateway',
  },

  transpilePackages: [
    '@mui/x-date-pickers',
    '@mui/x-charts',
    '@mui/x-data-grid',
  ],

  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  
  modularizeImports: {
    '@mui/icons-material': {
      transform: '@mui/icons-material/{{member}}',
    },
  },
}

module.exports = nextConfig