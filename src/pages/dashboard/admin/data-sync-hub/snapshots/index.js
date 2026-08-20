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
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  useEffect
} from 'react';
import Head from 'next/head';
import React from 'react';
import { AdminGuard } from '../../../../../components/authentication/admin-guard';
import { DashboardLayout } from '../../../../../components/dashboard/dashboard-layout';
import { gtm } from '../../../../../lib/gtm';
import { DataSyncHubSnapshotsDashboard } from '../../../../../components/dashboard/data-sync-hub/snapshots/datasynchub-snapshots-dashboard';

const DSHDAdminSnapshots = () => {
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

DSHDAdminSnapshots.getLayout = (page) => (
  <AdminGuard>
    <DashboardLayout>{page}</DashboardLayout>
  </AdminGuard>
);
export default DSHDAdminSnapshots;
