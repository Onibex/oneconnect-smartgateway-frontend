import { useEffect } from 'react';
import Head from 'next/head';
import { Box, Container } from '@mui/material';
import { DashboardLayout } from '../../../components/dashboard/dashboard-layout';
import { AddKafkaConnectWizard } from '../../../components/dashboard/id/add-kafka-connect-wizard';
import { gtm } from '../../../lib/gtm';
import { AuthGuard } from '../../../components/authentication/auth-guard';

const AddKafkaConnect = () => {
  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  return (
    <>
      <Head>
        <title>Dashboard: Add Kafka Connect | OneConnect</title>
      </Head>
      <Box component="main" sx={{ flexGrow: 1, py: 8 }}>
        <Container maxWidth="md">
          <AddKafkaConnectWizard />
        </Container>
      </Box>
    </>
  );
};

AddKafkaConnect.getLayout = (page) => (
  <AuthGuard>
    <DashboardLayout>{page}</DashboardLayout>
  </AuthGuard>
);

export default AddKafkaConnect;
