/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
/* eslint-disable react-hooks/exhaustive-deps */
import { AuthGuard } from '../../components/authentication/auth-guard';
import { DashboardLayout } from '../../components/dashboard/dashboard-layout';
import {
  Box,
  Container,
  Grid,
} from '@mui/material';
import { OCMainDashboard } from '../../components/dashboard/oc-main-dashboard';
import { OverviewBanner } from '../../components/dashboard/overview-banner';
import { useTranslation } from 'react-i18next';
import {
  useState,
  useEffect
} from 'react';
import { gtm } from '../../lib/gtm';
import Head from 'next/head';
import React from 'react';

const OCDashboard = () => {
  const { t } = useTranslation();
  const [displayBanner, setDisplayBanner] = useState(true);
  const [open, setOpen] = React.useState(false);
  const handleDismissBanner = () => {
    // Update the persistent state
    localStorage.setItem('userDismiss', '1');
    setDisplayBanner(false);
  };

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  return (
    <>
      <Head>
        <title>Dashboard: One Connect </title>
      </Head>
      <Container maxWidth='100%'>
        {/* <Box
          component='main'
          sx={{
            mt: 4,
            display: 'flex',
          }}
        >
          <Container maxWidth='100%'>
            {localStorage.getItem('webUpdateDate') !== 'null' && localStorage.getItem('userDismiss') === '0'
              ? (
                <Grid container spacing={4} mb={2}>
                  {displayBanner && (
                    <Grid item xs={12}>
                      <OverviewBanner onDismiss={handleDismissBanner} />
                    </Grid>
                  )}
                </Grid>
              ) : (
                ''
              )}
          </Container>
        </Box> */}
        <Box
          component='main'
          sx={{
            flexGrow: 1,
            mt: 4,
            alignItems: 'center',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <OCMainDashboard />
        </Box>
      </Container >
    </>
  );
};

OCDashboard.getLayout = (page) => (
  <AuthGuard>
    <DashboardLayout>{page}</DashboardLayout>
  </AuthGuard>
);
export default OCDashboard;
