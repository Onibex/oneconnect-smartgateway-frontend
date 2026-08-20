/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import * as React from 'react';
import _ from 'lodash';
import {
  Typography,
  Card,
  Grid,
  Box,
  Button,
  Link,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
} from '@mui/material';
import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { Scrollbar } from "../../components/scrollbar";
import NextLink from 'next/link';
import Tooltip from '@mui/material/Tooltip';
import { gtm } from '../../lib/gtm';
import { handleLogout } from '../../functions/logout';
import { useRouter } from 'next/router';
import toast from "react-hot-toast";
import axios from 'axios';
import { useMounted } from '../../hooks/use-mounted';

export const OCMainDashboard = () => {
  const router = useRouter();
  const isMounted = useMounted();
  const { t } = useTranslation();
  const name = localStorage.getItem('email').substring(0, localStorage.getItem('email').indexOf('@'))
  const [workspaceDetails, setWorkspaceDetails] = useState([]);
  const enableWorkspaceCreation = process.env.NEXT_PUBLIC_ENABLE_WORKSPACE_CREATION === 'true';


  const userRole = localStorage.getItem('role');

  const config = {
    headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
  };
  const getWorkspaceDetails = useCallback(async () => {
    axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/workspace/company/${localStorage.getItem('email')}`, config)
      .then(async (response) => {
        setWorkspaceDetails(response.data);
      }).catch((error) => {
        if (error.response.status == 401) {
          toast(t('Token has expired. Please log in again'), {
            icon: '⌛',
            duration: 10000
          });
          handleLogout()
          router.push('/');
        } else {
          toast.error(t('An error occurred: ') + error);
        }
      })
  }, [isMounted]);

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    getWorkspaceDetails();
  }, []);

  return (
    <Grid container spacing={3} maxWidth='80%'>
      <Grid item md={12} xs={12}>
        <Typography variant='h2'
          style={{
            color: '#5195c8',
          }}
        >
          {t('Hi')} {name}{t(',')}
        </Typography>
        <Grid item md={12} xs={12}>
          <Typography variant='h2'
            style={{
              color: '#5195c8',
            }}
          >
            {t('Welcome to Onibex One Connect.')}
          </Typography>
        </Grid >


        {userRole !== 'ROLE_ADMIN' || enableWorkspaceCreation && (
          <Card sx={{
            boxShadow: '0px 5px 10px 5px rgba(0, 0, 0, 0.1)',
            flexGrow: 1,
            borderRadius: 3,
            mt: 7,
            mb: 7,
            backgroundColor: '#27273D'
          }}>
            {/* <Grid container spacing={0}> */}
            {/* <Grid item md={6} xs={6} sx={{ my: 0 }}>
                <img
                  src='/static/homeCard.png'
                  width={'100%'}
                  style={{ minHeight: '100%' }}
                />
              </Grid> */}
            {/* <Grid item md={6} xs={6}> */}
            <Grid item md={12} xs={12}>
              <Typography sx={{
                color: 'white',
                fontSize: '17px',
                // mt: 7,
                mt: 4,
                mb: 3,
                mx: 5
              }}>
                {t('Bring your data from SAP to confluent cloud for testing using our managed connectors or generate rock data for testing.')}
              </Typography>
            </Grid>
            <Grid item md={12} xs={12}>
              <Link
                style={{
                  color: '#5195c8',
                  fontWeight: 'bold',
                  textDecoration: 'none',
                }}
                target='_blank'
                href={'/dashboard/new-workspace'}
              >
                <Button
                  size='large'
                  type='submit'
                  variant='contained'
                  sx={{
                    textTransform: 'unset',
                    margin: 'auto',
                    backgroundColor: '#5195c8',
                    color: 'white',
                    mx: 5,
                    marginBottom: 3,
                    '&:hover': {
                      backgroundColor: '#2f67bd',
                    },
                  }}
                >
                  {t('Add SAP Link')}
                </Button>
              </Link>
            </Grid>

            {/* </Grid> */}
            {/* </Grid> */}
          </Card >
        )}

        {workspaceDetails.length != 0 ?
          <div className="row">
            <h4 style={{
              fontWeight: '600',
              marginTop: '25px',
              marginBottom: '25px'
            }}>
              SAP Links
            </h4>

            <Grid item md={12} xs={12} mb={5}>
              <Card>
                <Scrollbar
                  sx={{
                    height: "100%",
                    "& .simplebar-content": {
                      height: "100%",
                    },
                  }}
                >
                  <TableContainer
                    style={{
                      maxHeight: 300
                    }}
                  >
                    <Table>
                      <TableHead>
                        <TableRow height={'60px'}>
                          <TableCell align="left">{t("SAP Link NAME")}</TableCell>
                          <TableCell align="left">{t("SAP ENVIRONMENT")}</TableCell>
                          <TableCell align="left">{t("NUMBER OF PARTITIONS")}</TableCell>
                          <TableCell align="left">{t("NUMBER OF REPLICAS")}</TableCell>
                          <TableCell align="left">{t("RETENTION PERIOD")}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {workspaceDetails.map((option) => {
                          return (
                            <TableRow hover
                              height={"64px"}
                              key={option.id}>
                              <TableCell>
                                <Box
                                  sx={{
                                    alignItems: "center",
                                    display: "flex",
                                  }}
                                >
                                  <NextLink
                                    href={{
                                      pathname: `/dashboard/id`,
                                      query: { workspaceId: option.id, workspaceName: option.topicPrefix }
                                    }}
                                    passHref
                                  >
                                    <Tooltip title={option.topicPrefix} arrow>
                                        <Typography
                                          color="#5195c8"
                                          variant="subtitle2"
                                          noWrap>
                                          {option.topicPrefix}
                                        </Typography>
                                    </Tooltip>
                                  </NextLink>
                                </Box>
                              </TableCell>

                              <TableCell>
                                <Box
                                  sx={{
                                    alignItems: "center",
                                    display: "flex",
                                  }}
                                >
                                  <Typography color="textSecondary"
                                    variant="subtitle2">
                                    {option.sapEnvironment}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Box
                                  sx={{
                                    alignItems: "center",
                                    display: "flex",
                                  }}
                                >
                                  <Typography color="textSecondary"
                                    variant="subtitle2">
                                    {option.kafkaConfiguration?.partition || ""}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Box
                                  sx={{
                                    alignItems: "center",
                                    display: "flex",
                                  }}
                                >
                                  <Typography color="textSecondary"
                                    variant="subtitle2">
                                    {option.kafkaConfiguration?.replicas || ""}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Box
                                  sx={{
                                    alignItems: "center",
                                    display: "flex",
                                  }}
                                >
                                  <Typography color="textSecondary"
                                    variant="subtitle2">
                                    {option.kafkaConfiguration?.retention || ""}
                                  </Typography>
                                </Box>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Scrollbar>
              </Card>
            </Grid>
          </div>
          :
          ''
        }
      </Grid >
    </Grid >
  );
};
