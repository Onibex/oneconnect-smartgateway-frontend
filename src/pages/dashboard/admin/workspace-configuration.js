/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { useRouter } from 'next/router';
import { Typography, Box, Link } from '@mui/material';

import { AdminGuard } from '../../../components/authentication/admin-guard';
import { DashboardLayout } from '../../../components/dashboard/dashboard-layout';
import { OcDisplayConfiguration } from '../../../components/dashboard/config/oc-configuration';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const AdminWorkspaceConfigurationPage = () => {
  const router = useRouter();
  const { workspaceId, workspaceName } = router.query;

  const handleGoBack = () => {
    router.back();
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Link
          component="button"
          color="textPrimary"
          onClick={handleGoBack}
          sx={{
            alignItems: "center",
            display: "flex",
            textDecoration: 'none',
            cursor: 'pointer',
            gap: 1,
            '&:hover': {
              textDecoration: 'underline'
            }
          }}
        >
          <FontAwesomeIcon icon={faArrowLeft} />
          <Typography variant="subtitle2">Back to metrics</Typography>
        </Link>
      </Box>
      <OcDisplayConfiguration isAdminView={true} />
    </Box>
  );

};
AdminWorkspaceConfigurationPage.getLayout = (page) => (
  <AdminGuard>
    <DashboardLayout>{page}</DashboardLayout>
  </AdminGuard>
);
export default AdminWorkspaceConfigurationPage;