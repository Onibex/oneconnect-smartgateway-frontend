/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import * as React from "react";
import _ from "lodash";
import NextLink from 'next/link';
import {
  Typography,
  Grid,
  Box,
  CircularProgress,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { useState, useCallback, useEffect } from "react";
import { useMounted } from "../../../hooks/use-mounted";
import toast from "react-hot-toast";
import axios from "axios";
import { gtm } from "../../../lib/gtm";
import { useRouter } from "next/router";
import { useSettings } from "../../../hooks/use-settings";
import { handleLogout } from "../../../functions/logout";
import AddIcon from '@mui/icons-material/Add';


export const DataSyncHubGridDashboard = () => {
  const { t } = useTranslation();
  const isMounted = useMounted();

  const getValues = (settings) => ({
    theme: settings.theme,
  });
  const [theme, setTheme] = useState("");
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));

  const config = {
    headers: { Authorization: `Bearer ${localStorage.getItem("token_oc")}` },
  };

  useEffect(() => {
    setValues(getValues(settings));
  }, [settings]);

  const router = useRouter();
  const query = router.query;
  var URL = query.workspaceId;
  var URLName = query.workspaceName;
  const [dataSyncHubs, setDataSyncHubs] = useState([]);
  const [loading, setLoading] = useState(false);

  const user = localStorage.getItem('email');

  const getDataSyncHubsByUser = useCallback(
    async () => {
      axios
        .get(
          `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LICENSEMANAGER_PATH_API_BASE}/datasync-licenses/user/${user}`,
          config
        )
        .then(async (response) => {
          setDataSyncHubs(response.data);
        })
        .catch((error) => {
          if (error.response.status == 401) {
            toast(t("Token has expired. Please log in again"), {
              icon: "⌛",
              duration: 10000,
            });
            handleLogout();
            router.push("/");
          } else {
            toast.error(t("An error occurred: ") + error);
          }
        });
    },
    [isMounted]
  );

  useEffect(() => {

    const fetchMetrics = () => {
      getDataSyncHubsByUser();
    };

    fetchMetrics();

    const interval = setInterval(fetchMetrics, 15000);

    return () => clearInterval(interval);
  }, [getDataSyncHubsByUser]);


  const [stepperOrientation, setStepperOrientation] = useState(
    window.innerWidth
  );
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const updateWindowDimensions = () => {
      const newWidth = window.innerWidth;
      setWidth(newWidth);
    };
    window.addEventListener("resize", updateWindowDimensions);
    {
      width < 808
        ? setStepperOrientation("vertical")
        : width > 808
          ? setStepperOrientation("horizontal")
          : "";
    }
    return () => window.removeEventListener("resize", updateWindowDimensions);
  }, [width]);

  return (
    <div>
      <Grid container style={{ marginBottom: '16px' }}>
        <Typography variant="h2" align="center" style={{ color: '#5195c8', marginBottom: '16px' }}>
          {t('Welcome to Onibex One Connect.')}
        </Typography>
      </Grid>

      <Box sx={{ flexGrow: 1 }}>
        <h2 style={{
          fontWeight: '600',
          marginTop: '25px',
          marginBottom: '25px'
        }}>
          All Connections
        </h2>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <CircularProgress />
          </Box>
        ) : dataSyncHubs.length === 0 ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <Typography variant="body1">No data available.</Typography>
          </Box>
        ) : (
          <Grid container spacing={3} justifyContent="center">
            {dataSyncHubs.map((datasynchub) => (
              <Grid
                item
                key={datasynchub.dataSyncHubId}
                xs={12}
                sm={6}
                md={3}
              >
                <NextLink href={`/dashboard/data-sync-hub/hub?id=${datasynchub.id}`} passHref>
                  <Box
                    sx={{
                      padding: '16px',
                      border: '2px solid transparent',
                      borderRadius: '20px',
                      height: '100px',
                      boxShadow: '0px 2px 4px rgba(0,0,0,0.1)',
                      textAlign: 'center',
                      backgroundColor: '#f9fafc',
                      cursor: 'pointer',
                      backgroundColor: (theme) =>
                        theme.palette.mode === 'dark' ? '#111827' : 'white',
                      transition: 'border-color 0.3s ease',
                      '&:hover': {
                        borderColor: '#6ca4d2',
                      },
                    }}>
                    <Typography
                      variant="h6"
                      style={{
                        color: (theme) => {
                          theme.palette.mode === 'dark' ? 'white' : '#333'
                        },
                        fontWeight: 'bold',
                      }}
                    >
                      {datasynchub.name}
                    </Typography>
                    <Typography
                      variant="subtitle1"
                      style={{
                        color: (theme) => {
                          theme.palette.mode === 'dark' ? 'white' : '#6ca4d2'
                        },
                      }}
                    >
                      {datasynchub.totalRowsProcessed + ' Unique Row'}
                    </Typography>
                  </Box>
                </NextLink>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </div>
  );
};