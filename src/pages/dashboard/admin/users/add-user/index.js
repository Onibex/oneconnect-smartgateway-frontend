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
import { OcAddCustomer } from '../../../../../components/dashboard/customers/add-customer/oc-add-customer';
import { useRouter } from 'next/router';
import { DashboardLayout } from '../../../../../components/dashboard/dashboard-layout';
import { gtm } from '../../../../../lib/gtm';
import { AdminGuard } from '../../../../../components/authentication/admin-guard';

const OCAddCustomersDashboard = () => {
  const { t } = useTranslation();
  const router = useRouter();

  // Variable de entorno para habilitar o deshabilitar la creación de usuarios
  const enableUserCreation = process.env.NEXT_PUBLIC_SMTP_ENABLED === 'true';

  useEffect(() => {
    gtm.push({ event: 'page_view' });

    // Si la creación de usuarios está deshabilitada, redirigir al dashboard
    if (!enableUserCreation) {
      router.push('/dashboard/admin/users');
    }
  }, [enableUserCreation, router]);


  return (
    <>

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
            {enableUserCreation ? (
              <OcAddCustomer />
            ) : (
              <></>
            )}
          </Container>
        </Box>
      </>
    </>
  );
};

OCAddCustomersDashboard.getLayout = (page) => (
  <AdminGuard>
    <DashboardLayout>{page}</DashboardLayout>
  </AdminGuard>
);
export default OCAddCustomersDashboard;