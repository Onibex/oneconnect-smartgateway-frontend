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
import { gtm } from '../../../../../lib/gtm';
import { KafkaRowMetrics } from '../../../../../components/dashboard/data-sync-hub/kafkarowmetrics/datasynchub-kafkarowmetrics';
import { AdminGuard } from '../../../../../components/authentication/admin-guard';
import { DashboardLayout } from '../../../../../components/dashboard/dashboard-layout';

const AdminKRMMetricsDashboard = () => {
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
          <KafkaRowMetrics/>              
        </Container>
      </Box>  
      
    </>
  );
};

AdminKRMMetricsDashboard.getLayout = (page) => (
  <AdminGuard>
    <DashboardLayout>{page}</DashboardLayout>
  </AdminGuard>
);
export default AdminKRMMetricsDashboard;
