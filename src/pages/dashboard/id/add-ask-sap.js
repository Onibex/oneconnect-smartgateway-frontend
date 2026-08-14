import { useEffect } from 'react';
import Head from 'next/head';
import { Box, Container } from '@mui/material';
import { DashboardLayout } from '../../../components/dashboard/dashboard-layout';
import { AddAskSapWizard } from '../../../components/dashboard/id/add-ask-sap-wizard';
import { useTranslation } from 'react-i18next';
import { gtm } from '../../../lib/gtm';
import { AuthGuard } from '../../../components/authentication/auth-guard';

const AddAskSap = () => {
  const { t } = useTranslation();

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  return (
    <>
      <Head>
        <title>
          Dashboard: Add Ask Sap | OneConnect
        </title>
      </Head>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 8
        }}
      >
        <Container maxWidth="md">
          <AddAskSapWizard />
        </Container>
      </Box>
    </>
  );
};

AddAskSap.getLayout = (page) => (
  <AuthGuard>
    <DashboardLayout>
      {page}
    </DashboardLayout>
  </AuthGuard>
);

export default AddAskSap;
