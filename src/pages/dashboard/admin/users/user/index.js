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
  import { useRouter } from 'next/router';
  import { DashboardLayout } from '../../../../../components/dashboard/dashboard-layout';
  import { gtm } from '../../../../../lib/gtm';
  import { OCCustomersDetails } from '../../../../../components/dashboard/customers/customer-details/oc-customer-details';
  import { AuthGuard } from '../../../../../components/authentication/auth-guard';
  
  const OCAddCustomersDashboard = () => {
    const { t } = useTranslation();
    const router = useRouter();
    
    useEffect(() => {
      gtm.push({ event: 'page_view' });
    }, []);
  
  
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
                <OCCustomersDetails />
           
            </Container>
          </Box>
        </>
      </>
    );
  };
  
  OCAddCustomersDashboard.getLayout = (page) => (
    <AuthGuard>
      <DashboardLayout>{page}</DashboardLayout>
    </AuthGuard>
  );
  export default OCAddCustomersDashboard;