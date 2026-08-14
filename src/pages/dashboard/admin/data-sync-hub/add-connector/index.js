/* eslint-disable react-hooks/exhaustive-deps */
import {
  Box,
  Container,
} from '@mui/material';
import {
  useEffect
} from 'react';
import Head from 'next/head';
import React from 'react';
import { AdminGuard } from '../../../../../components/authentication/admin-guard';
import { gtm } from '../../../../../lib/gtm';
import { DashboardLayout } from '../../../../../components/dashboard/dashboard-layout';
import { AddConnectorLicense } from '../../../../../components/dashboard/data-sync-hub/admin-panel/add-connector-license';

const CreateConnectorLicense = () => {
  

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  let userRole = sessionStorage.getItem('role');

  return (
    <>
      {userRole == "ROLE_ADMIN" ? (
        <>
        <Head>
          <title>Dashboard: DataSync Hub </title>
        </Head>
        <Box
          component='main'
          sx={{
            flexGrow: 1,
            paddingTop: 6,
            paddingBottom: 0,
            width: '100%',
          }}
        >
          <Container maxWidth='100%'
          >
              <AddConnectorLicense/>
          </Container>
        </Box>  
        
      </>
      ) : (
        <></>
      )}
    </>
  );s
};

CreateConnectorLicense.getLayout = (page) => (
  <AdminGuard>
    <DashboardLayout>{page}</DashboardLayout>
  </AdminGuard>
);
export default CreateConnectorLicense;