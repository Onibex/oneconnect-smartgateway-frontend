/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import {
  useEffect,
  useState
} from 'react';
import {
  Card,
  Container,
} from '@mui/material';
import { GuestGuard } from '../../components/authentication/guest-guard';
import { OCPasswordRecovery } from '../../components/authentication/oc-password-recovery';
import { gtm } from '../../lib/gtm';
import { useSettings } from '../../hooks/use-settings';
import { PopUp } from '../../components/popup';
import { useTranslation } from 'react-i18next';
import Head from 'next/head';

const PasswordRecovery = () => {
  const { t } = useTranslation();
  const getValues = (settings) => ({
    theme: settings.theme,
  });
  const [theme, setTheme] = useState('');
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));

  useEffect(() => {
    setValues(getValues(settings));
    gtm.push({ event: 'page_view' });
  }, [settings]);

  return (
    <>
      <Head>
        <title>Password Recovery | One Connect</title>
      </Head>
      <main style={{
        background: "linear-gradient(to right, #2D4975, #3680C0)"
      }}>
        <Container
          maxWidth='sm'
          sx={{
            minHeight: '100vh',
            py: {
              xs: '130px',
              md: '130px',
            },
          }}
        >
          <Card
            sx={{
              boxShadow: '0px 20px 100px 5px rgba(0, 0, 0, 0.7)',
              flexGrow: 1,
              borderRadius: 3,
              pl: 6,
              pr: 6,
              pb: 6,
              pt: 3
            }}
          >
            <OCPasswordRecovery />
          </Card>
        </Container>
      </main>
      <PopUp />
    </>
  );
};

PasswordRecovery.getLayout = (page) => <GuestGuard>{page}</GuestGuard>;

export default PasswordRecovery;
