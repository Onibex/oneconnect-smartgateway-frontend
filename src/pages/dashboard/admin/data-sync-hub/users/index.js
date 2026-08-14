/* eslint-disable react-hooks/exhaustive-deps */
import { DashboardLayout } from '../../../../../components/dashboard/dashboard-layout';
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
import { DSHUsersDashboard } from '../../../../../components/dashboard/data-sync-hub/admin-panel/datasynchub-users';

const DSHDAdminDashboard = () => {
  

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
              <DSHUsersDashboard/>
          </Container>
        </Box>  
        
      </>
      ) : (
        <></>
      )}
    </>
  );s
};

DSHDAdminDashboard.getLayout = (page) => (
  <AdminGuard>
    <DashboardLayout>{page}</DashboardLayout>
  </AdminGuard>
);
export default DSHDAdminDashboard;