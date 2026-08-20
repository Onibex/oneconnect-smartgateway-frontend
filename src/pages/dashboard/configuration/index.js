/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { AuthGuard } from '../../../components/authentication/auth-guard';
import { DashboardLayout } from '../../../components/dashboard/dashboard-layout';
import {
  Box,
  Container,
  Grid,
} from '@mui/material';
import { OCIdWorkspace } from '../../../components/dashboard/id/oc-id-workspace';
import { useTranslation } from 'react-i18next';
import {
  useState,
  useEffect
} from 'react';
import { gtm } from '../../../lib/gtm';
import Head from 'next/head';
import React from 'react';
import { OcDisplayConfiguration } from '../../../components/dashboard/config/oc-configuration';

const OcConfiguration = () => {
  const { t } = useTranslation();

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  return (
    <>
      <Head>
        <title>Dashboard: One Connect </title>
      </Head>
      <Box
        component='main'
        // component={'p'}
        sx={{
          flexGrow: 1,
          paddingTop: 6,
          paddingBottom: 0,
          width: '100%',
        }}
      >
        <Container maxWidth='100%'
        >
          <OcDisplayConfiguration/>              
        </Container>
      </Box>  
      
    </>
  );
};

OcConfiguration.getLayout = (page) => (
  <AuthGuard>
    <DashboardLayout>{page}</DashboardLayout>
  </AuthGuard>
);
export default OcConfiguration;
