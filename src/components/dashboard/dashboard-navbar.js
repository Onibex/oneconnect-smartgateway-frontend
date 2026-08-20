/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
/* eslint-disable react-hooks/exhaustive-deps */
import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import {
  AppBar,
  Avatar,
  Box,
  ButtonBase,
  IconButton,
  Toolbar,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Menu as MenuIcon } from '../../icons/menu';
import { AccountPopover } from './account-popover';
import { UserCircle as UserCircleIcon } from '../../icons/user-circle';
import { useMounted } from '../../hooks/use-mounted';
import { useEffect, useCallback } from 'react';
import { useSettings } from '../../hooks/use-settings';

const languages = {
  es: '/static/icons/mx_flag.svg',
  en: '/static/icons/uk_flag.svg',
};
const DashboardNavbarRoot = styled(AppBar)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  ...(theme.palette.mode === 'light'
    ? {
      boxShadow: theme.shadows[3],
    }
    : {
      backgroundColor: theme.palette.background.paper,
      borderBottomColor: theme.palette.divider,
      borderBottomStyle: 'solid',
      borderBottomWidth: 1,
      boxShadow: 'none',
    }),
}));
const ChangeTheme = () => {
  const getValues = (settings) => ({
    theme: settings.theme,
  });

  const { settings, saveSettings } = useSettings();
  const [theme, setTheme] = useState('');
  const [values, setValues] = useState(getValues(settings));

  useEffect(() => {
    setValues(getValues(settings));
  }, [settings]);

  const handleSave = (field, value) => {
    setValues({
      ...values,
      [field]: value,
    });

    {
      values.theme === 'light'
        ? setTheme((values.theme = 'dark'))
        : values.theme === 'dark'
          ? setTheme((values.theme = 'light'))
          : '';
    }

    saveSettings(values);
    setTheme(values.theme);
  };

  return (
    <>
      <IconButton onClick={handleSave} sx={{ ml: 1 }}>
        <Box
          sx={{
            display: 'flex',
            height: 20,
            width: 20,
            '& img': {
              width: '100%',
            },
          }}
        >
          <img
            alt=''
            src={
              values.theme === 'light'
                ? '/static/icons/moon-solid.svg'
                : '/static/icons/sun-solid.svg'
            }
          />
        </Box>
      </IconButton>
    </>
  );
};

const AccountButton = () => {
  const isMounted = useMounted();
  const [idUser, setIdUser] = useState(localStorage.getItem('idUser'));
  const [picture, setPicture] = useState('');

  const anchorRef = useRef(null);
  const [openPopover, setOpenPopover] = useState(false);
  const { t } = useTranslation();

  const handleOpenPopover = () => {
    setOpenPopover(true);
  };

  const handleClosePopover = () => {
    setOpenPopover(false);
  };

  return (
    <>
      <Box
        component={ButtonBase}
        onClick={handleOpenPopover}
        ref={anchorRef}
        sx={{
          alignItems: 'center',
          display: 'flex',
          ml: 2,
        }}
      >
        <Avatar
          sx={{
            height: 40,
            width: 40,
          }}
          src={picture !== '' ? picture : '../../../static/UserLogo.png'}
        >
          <UserCircleIcon fontSize='small' />
        </Avatar>
      </Box>

      <AccountPopover
        anchorEl={anchorRef.current}
        onClose={handleClosePopover}
        open={openPopover}
      />
    </>
  );
};

export const DashboardNavbar = (props) => {
  const { onOpenSidebar, ...other } = props;

  return (
    <>
      <DashboardNavbarRoot
        sx={{
          left: {
            xl: 280,
          },
          width: {
            xl: 'calc(100% - 280px)',
          },
        }}
        {...other}
      >
        <Toolbar
          disableGutters
          sx={{
            minHeight: 64,
            left: 0,
            px: 2,
          }}
        >
          <IconButton
            onClick={onOpenSidebar}
            sx={{
              display: {
                xs: 'inline-flex',
                xl: 'none',
              },
            }}
          >
            <MenuIcon fontSize='small' />
          </IconButton>
          <Box sx={{ flexGrow: 1 }} />
          <ChangeTheme />
          <AccountButton />
        </Toolbar>
      </DashboardNavbarRoot>
    </>
  );
};

DashboardNavbar.propTypes = {
  onOpenSidebar: PropTypes.func,
};
