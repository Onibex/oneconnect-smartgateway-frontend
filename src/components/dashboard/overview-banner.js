/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  Card,
  Chip,
  Typography
} from '@mui/material';
import { useTranslation } from 'react-i18next';

export const OverviewBanner = (props) => {
  const { onDismiss, ...other } = props;
  const { t } = useTranslation();

  return (
    <Card
      sx={{
        alignItems: 'center',
        backgroundColor: 'primary.main',
        color: 'primary.contrastText',
        display: 'flex',
        flexDirection: {
          xs: 'column',
          md: 'row',
        },
        p: 4,
      }}
      {...other}
    >
      <Box
        sx={{
          mr: 4,
          width: 200,
          height: 200,
          '& img': {
            height: 200,
            width: 'auto',
          },
        }}
      >
        <img alt='' src='/static/banner-illustration.png' />
      </Box>
      <div>
        <div>
          <Chip color='secondary' label={t('New')} />
        </div>
        <Typography color='inherit' sx={{ mt: 2 }} variant='h4'>
          {/*La fecha debe venir con formato MM/DD/AAAA HH:mm:ss GMT-0600 */}
          {t('Maintenance scheduled for ') +
            new Date(localStorage.getItem('webUpdateDate')).toLocaleString(
              localStorage.getItem('idLang') === '5' ? 'es-ES' : 'en-US',
              {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                timeZoneName: 'short',
              }
            )}
        </Typography>
        <Typography color='inherit' sx={{ mt: 1 }} variant='subtitle2'>
          {t('In order to provide you with the best experience, the system will go into maintenance')}
        </Typography>
        <Box sx={{ mt: 2 }}>
          <Button
            color='secondary'
            onClick={onDismiss}
            variant='contained'
            sx={{
              '&:hover': {
                backgroundColor: '#2f67bd',
              },
            }}>
            {t('Dismiss Banner')}
          </Button>
        </Box>
      </div>
    </Card>
  );
};

OverviewBanner.propTypes = {
  onDismiss: PropTypes.func,
};
