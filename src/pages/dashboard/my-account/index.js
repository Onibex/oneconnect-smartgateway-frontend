import {
  Box,
  Container,
  Typography
} from "@mui/material";
import Head from "next/head";
import { AuthGuard } from "../../../components/authentication/auth-guard";
import { DashboardLayout } from "../../../components/dashboard/dashboard-layout";
import { MyAccountForm } from "../../../components/dashboard/my-account/myaccount-form";
import { useTranslation } from "react-i18next";
import { gtm } from "../../../lib/gtm";
import { useEffect } from "react";

const MyAccount = () => {
  const { t } = useTranslation();

  useEffect(() => {
    gtm.push({ event: "page_view" });
  }, []);

  return (
    <>
      <Head>
        <title>My Account | One Connect</title>
      </Head>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          paddingTop: 6,
          paddingBottom: 0,
        }}
      >
        <Container maxWidth="100%">
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4"
              style={{ fontWeight: "bold" }}>
              {t("My Account")}
            </Typography>
          </Box>
          <MyAccountForm />
        </Container>
      </Box>
    </>
  );
};

MyAccount.getLayout = (page) => (
  <AuthGuard>
    <DashboardLayout>{page}</DashboardLayout>
  </AuthGuard>
);
export default MyAccount;
