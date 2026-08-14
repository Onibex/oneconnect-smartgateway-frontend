/* eslint-disable react-hooks/exhaustive-deps */
import { AuthGuard } from '../../../components/authentication/auth-guard';
import { DashboardLayout } from '../../../components/dashboard/dashboard-layout';
import { Box, Container } from '@mui/material';
import { OCNewWorkspace } from '../../../components/dashboard/new-workspace/oc-new-workspace';
import Head from 'next/head';
import React from 'react';
import { useEffect } from 'react';
import { gtm } from '../../../lib/gtm';
import { useRouter } from 'next/router';

const OCWorkspace = () => {

  const role = localStorage.getItem("role");

  const router = useRouter();

  const enableWorkspaceCreation = process.env.NEXT_PUBLIC_ENABLE_WORKSPACE_CREATION === 'true';

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    if (!enableWorkspaceCreation) {
      router.push('/dashboard/admin/users');
    }
  }, [enableWorkspaceCreation, router]);

  return (
    <>
      <Head>
        <title>Dashboard: One Connect </title>
      </Head>
      {enableWorkspaceCreation ? <OCNewWorkspace /> : <></>}
    </>
  );
};

OCWorkspace.getLayout = (page) => (
  <AuthGuard>
    <DashboardLayout>{page}</DashboardLayout>
  </AuthGuard>
);
export default OCWorkspace;
