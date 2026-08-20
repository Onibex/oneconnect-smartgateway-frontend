/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  useEffect,
  useRef,
  useState,
  useCallback
} from 'react';
import NextLink from 'next/link';
import { useMounted } from '../../hooks/use-mounted';
import { useRouter } from 'next/router';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Divider,
  Drawer,
  Typography,
  Grid,
  useMediaQuery,
  Link,
  Tooltip,
  IconButton
} from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import SchoolIcon from '@mui/icons-material/School';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { Scrollbar } from '../scrollbar';
import { DashboardSidebarSection } from './dashboard-sidebar-section';
import { OrganizationPopover } from './organization-popover';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCloud, faGrip } from '@fortawesome/free-solid-svg-icons';
import { useSettings } from '../../hooks/use-settings';
import { Selector as SelectorIcon } from '../../icons/selector';
import axios from 'axios';
import toast from 'react-hot-toast';


const getSections = (t, items1) => [
  {
    title: t('Menu'),
    items: items1,
  },
];

export const DashboardSidebar = (props) => {
  const { t } = useTranslation();
  const { onClose, open } = props;
  const router = useRouter();
  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('xl'), {
    noSsr: true,
  });
  const [sections, setSections] = useState([]);
  const organizationsRef = useRef(null);
  const [openOrganizationsPopover, setOpenOrganizationsPopover] = useState(false);
  const isMounted = useMounted();
  const userRole = sessionStorage.getItem('role');

  const getSections2 = () => {
    const items = [];
    const childrens = [];
    let icon;
    let path;
    let title;

    if (userRole == 'ROLE_USER_LICENSE') {
      title = 'Data Sync Hub'
      icon = faCloud;
      path = '/dashboard/data-sync-hub';
    } else {
      title = 'Dashboard'
      icon = faGrip
      path = '/dashboard'
    }

    items.push({
      title: t(title),
      path: path,
      icon: (
        <Grid fontSize='large' sx={{ position: 'relative', mr: 2 }}>
          {icon && <FontAwesomeIcon icon={icon} fontSize='23' />}
        </Grid>
      ),
      children: childrens,
    });


    return items;
  };

  const returnUrl = '/dashboard';
  const items1 = getSections2();

  const getValues = (settings) => ({
    theme: settings.theme,
  });

  const [theme, setTheme] = useState('');
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));
  useEffect(() => {
    setValues(getValues(settings));
    setSections(getSections(t, items1));
  }, [settings]);
  const handlePathChange = () => {
    if (!router.isReady) {
      return;
    }

    if (open) {
      onClose?.();
    }
  };
  useEffect(
    handlePathChange,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [router.isReady, router.asPath]
  );
  const handleOpenOrganizationsPopover = () => {
    setOpenOrganizationsPopover(true);
  };
  const handleCloseOrganizationsPopover = () => {
    setOpenOrganizationsPopover(false);
  };

  const config = {
    headers: { Authorization: `Bearer ${localStorage.getItem("token_oc")}` },
  };

  // Definimos el estado inicial
  const [versions, setVersions] = useState({
    sapOtelBridgeVersion: 'v0.0.0',
    producerVersion: 'v0.0.0',
    consumerVersion: 'v0.0.0'
  });

  const getVersions = useCallback(
    async () => {
      axios
        .get(
          `${process.env.NEXT_PUBLIC_API_BASE}/builder/api/v1/versions`
        )
        .then(async (response) => {
          // Guardamos el objeto completo que devuelve tu backend
          setVersions({
            sapOtelBridgeVersion: response.data.sapotelbridge,
            producerVersion: response.data.producer,
            consumerVersion: response.data.consumer
          });
        })
        .catch((error) => {
          if (error.response?.status === 401) {
            toast(t("Token has expired. Please log in again"), {
              icon: "⌛",
              duration: 10000,
            });
            handleLogout();
            router.push("/");
          } else {
            toast.error(t("An error occurred fetching versions: ") + error.message);
          }
        });
    },
    [isMounted] // Mantengo tu dependencia original
  );

  // No olvides llamar a la función en un useEffect al cargar el componente
  useEffect(() => {
    getVersions();
  }, [getVersions]);

  const content = (
    <>
      <Scrollbar
        sx={{
          height: '100%',
          '& .simplebar-content': {
            height: '100%',
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
          }}
        >
          <div>
            <Box sx={{ mt: 1.5, mb: 1.5, ml: 1.5, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              <Grid>
                <NextLink href={localStorage.getItem('returnUrl') || '/'} passHref legacyBehavior>
                  <Link>
                    <img
                      src={values.theme === 'light' ? '/static/oneConnectLogo/light/logo-oneconnect.png' : '/static/oneConnectLogo/light/logo-oneconnect.png'}
                      style={{ width: '250px', height: '100px', display: 'block' }}
                      alt="Logo"
                    />
                  </Link>
                </NextLink>
              </Grid>

              <Tooltip
                title={
                  <Box sx={{ p: 0.5 }}>
                    <Typography variant="caption" display="block" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                      Smartgateway components versions:
                    </Typography>
                    <Typography variant="caption" display="block">Frontend: {process.env.NEXT_PUBLIC_FRONTEND_VERSION}</Typography>
                    <Typography variant="caption" display="block">One Connect producer: {versions.producerVersion}</Typography>
                    <Typography variant="caption" display="block">One Connect consumer: {versions.consumerVersion}</Typography>
                    <Typography variant="caption" display="block">Otel-bridge: {versions.sapOtelBridgeVersion}</Typography>
                  </Box>
                }
                placement="bottom-start"
                arrow
              >
                <IconButton size="small" sx={{ ml: 1, mt: -1, color: 'text.secondary' }}>
                  <InfoIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
            <Box sx={{ px: 2 }}>
              <Box
                onClick={handleOpenOrganizationsPopover}
                ref={organizationsRef}
                sx={{
                  alignItems: 'center',
                  backgroundColor: (theme) => theme.palette.mode === "dark" ? "#1b2230" : "rgb(242, 244, 247)",
                  display: 'flex',
                  justifyContent: 'space-between',
                  px: 3,
                  py: '11px',
                  borderRadius: 1,
                }}
              >
                <div>
                  <Typography
                    fontWeight={600}
                    variant="subtitle1"
                    sx={{
                      color: (theme) => theme.palette.mode === "dark" ? "white" : "neutral.500",
                    }}
                  >
                    {t('Company')}
                  </Typography>
                  <Typography
                    color="neutral.400"
                    variant="body2"
                  >
                    {localStorage.getItem('companyName')}
                  </Typography>
                </div>
              </Box>
            </Box>
          </div>
          <Divider
            sx={{
              borderColor: 'natural.100',
              my: 2.5,
            }}
          />
          <Box sx={{ flexGrow: 1 }}>
            {sections.map((section) => (
              <DashboardSidebarSection
                key={section.title}
                path={router.asPath}
                sx={{
                  mt: 2,
                  '& + &': {
                    mt: 2,
                  },
                }}
                {...section}
              />
            ))}
          </Box>
          <Divider
            sx={{
              borderColor: 'natural.100',
              my: 2,
            }}
          />
          <Box sx={{ px: 2, pb: 2 }}>
            <NextLink
              href={process.env.NEXT_PUBLIC_LEARN_URL || '/docs'}
              passHref
              legacyBehavior
            >
              <Button
                component="a"
                target="_blank"
                rel="noopener noreferrer"
                fullWidth
                startIcon={<SchoolIcon />}
                endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                sx={{
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  pl: 2,
                  py: 1.2,
                  color: (theme) => theme.palette.mode === 'dark' ? 'neutral.300' : 'neutral.600',
                  backgroundColor: (theme) => theme.palette.mode === 'dark' ? '#1b2230' : 'rgb(242, 244, 247)',
                  borderRadius: 1,
                  '&:hover': {
                    backgroundColor: (theme) => theme.palette.mode === 'dark' ? '#242a38' : '#e3f2fd',
                  },
                }}
              >
                {t('Learn')}
              </Button>
            </NextLink>
          </Box>
        </Box>
      </Scrollbar>
    </>
  );

  if (lgUp) {
    return (
      <Drawer
        anchor='left'
        open
        PaperProps={{
          sx: {
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark' ? '#111827' : 'white',
            borderRightColor: 'divider',
            borderRightStyle: 'solid',
            borderRightWidth: (theme) =>
              theme.palette.mode === 'dark' ? 1 : 0,
            color: '#FFFFFF',
            width: 280,
            maxHeight: 1920,
          },
        }}
        variant='permanent'
      >
        {content}
      </Drawer>
    );
  }

  return (
    <Drawer
      anchor='left'
      onClose={onClose}
      open={open}
      PaperProps={{
        sx: {
          backgroundColor: (theme) =>
            theme.palette.mode === 'light'
              ? 'white'
              : theme.palette.mode === 'dark'
                ? '#111827'
                : 'green',
          color: '#FFFFFF',
          width: 280,
        },
      }}
      sx={{ zIndex: (theme) => theme.zIndex.appBar + 100 }}
      variant='temporary'
    >
      {content}
    </Drawer>
  );
};

DashboardSidebar.propTypes = {
  onClose: PropTypes.func,
  open: PropTypes.bool,
};