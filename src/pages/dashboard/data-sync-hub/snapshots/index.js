/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Box,
  Container,
  Grid,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  useState,
  useEffect
} from 'react';
import Head from 'next/head';
import React from 'react';
import { AuthGuard } from '../../../../components/authentication/auth-guard';
import { DashboardLayout } from '../../../../components/dashboard/dashboard-layout';
import { gtm } from '../../../../lib/gtm';
import { DataSyncHubInfoDashboard } from '../../../../components/dashboard/data-sync-hub/datasynchub-info-dashboard';
import { DataSyncHubSnapshotsDashboard } from '../../../../components/dashboard/data-sync-hub/snapshots/datasynchub-snapshots-dashboard';

const DSHSnapshots = () => {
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
          <DataSyncHubSnapshotsDashboard/>              
        </Container>
      </Box>  
      
    </>
  );
};

DSHSnapshots.getLayout = (page) => (
  <AuthGuard>
    <DashboardLayout>{page}</DashboardLayout>
  </AuthGuard>
);
export default DSHSnapshots;
