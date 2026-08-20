/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { useState, useCallback, useEffect } from 'react';
import NextLink from 'next/link';
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  ListItem,
  Typography,
  MenuItem,
  Link,
  IconButton,
  Dropdown,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Menu,
  Divider,
} from '@mui/material';
import { ChevronRight as ChevronRightIcon } from '../../icons/chevron-right';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCirclePlus } from '@fortawesome/free-solid-svg-icons';
import { useMounted } from '../../hooks/use-mounted';
import toast from "react-hot-toast";
import axios from 'axios';
import { gtm } from '../../lib/gtm';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';
import { handleLogout } from '../../functions/logout';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import GroupsIcon from '@mui/icons-material/Groups';
import AddIcon from '@mui/icons-material/Add';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import SettingsIcon from '@mui/icons-material/Settings';
import CloudIcon from '@mui/icons-material/Cloud';
import DeleteIcon from '@mui/icons-material/Delete';
import { DeleteWorkspace } from './delete-workspace';

export const DashboardSidebarItem = (props) => {
  const router = useRouter();
  const isMounted = useMounted();
  const [workspaces, setWorkspaces] = useState([]);
  const { t } = useTranslation();
  const queryString = window.location.search;
  const params = new URLSearchParams(queryString);
  const param00 = params.get('workspaceId');
  const intervalIdsSidebar = new Array;
  const clearAllIntervalsSideBar = () => {
    var aWorkspaceIntervals = sessionStorage.getItem('WorkspaceIntervalsSideBar');
    var aIntervals = new Array();
    if (aWorkspaceIntervals != '' && aWorkspaceIntervals) {
      aIntervals = (aWorkspaceIntervals || "").split(',');
    }
    for (const key00 in aIntervals) {
      const _oElement00 = aIntervals[key00];
      clearInterval(_oElement00);
    }
    sessionStorage.setItem('WorkspaceIntervalsSideBar', []);
    return true;
  };

  const config = {
    headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
  };

  const enableWorkspaceCreation = process.env.NEXT_PUBLIC_ENABLE_WORKSPACE_CREATION === 'true';
  const enableUserCreation = process.env.NEXT_PUBLIC_SMTP_ENABLED === 'true';

  const getWorkspaces = useCallback(async () => {
    axios.get(`${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/workspace/company/${localStorage.getItem('email')}`, config)
      .then(async (response) => {
        const workspacesData = response.data ? response.data.map(ws => ({ topicPrefix: ws.topicPrefix, sapEnvironment: ws.sapEnvironment })) : [];
        sessionStorage.setItem('userWorkspacesNames', JSON.stringify(workspacesData));
        if (isMounted()) {
          if (response.data !== null)
            setWorkspaces(response.data);
        }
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
    clearAllIntervalsSideBar();
    var aIntervals = new Array();
    getWorkspaces();
    const interval = setInterval(() => {
      getWorkspaces()
    }, 10000)
    var aWorkspaceIntervals = sessionStorage.getItem('WorkspaceIntervalsSideBar');
    if (aWorkspaceIntervals != '' && aWorkspaceIntervals) {
      aIntervals = (aWorkspaceIntervals || "").split(',');
    }
    aIntervals.push(interval);
    sessionStorage.setItem('WorkspaceIntervalsSideBar', aIntervals);
    return () => {
      setWorkspaces()
    }
  }, []);

  const [expanded, setExpanded] = useState(false);

  let userRole = sessionStorage.getItem('role');

  const handleAccordionToggle = () => {
    setExpanded(!expanded);
  };

  const {
    active,
    children,
    chip,
    depth,
    icon,
    info,
    open: openProp,
    path,
    title,
    ...other
  } = props;
  let paddingLeft = 18;

  if (depth > 0) {
    paddingLeft = 35 + 8 * depth;
  }

  const [anchorEl, setAnchorEl] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentWorkspace, setCurrentWorkspace] = useState({ id: null, name: '' });

  const handleClick = (event, id, name) => {
    setAnchorEl(event.currentTarget);
    setCurrentWorkspace({ id, name });
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleDeleteOpen = () => {
    setDialogOpen(true);
    handleClose();
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const deleteWorkspace = () => {
    handleDialogClose();

    const deletePromise = axios.delete(
      `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/workspace/${currentWorkspace.id}`,
      config
    );
    toast.promise(
      deletePromise,
      {
        loading: t('Deleting SAP Link...'),

        success: (response) => {
          if (param00 === currentWorkspace.id) {
            router.push({
              pathname: '/dashboard',
            });
          } else {
            getWorkspaces();
          }
          return t('SAP Link deleted successfully!');
        },
        error: (error) => {
          let errorMessage = t('An unexpected error occurred.');

          if (error.response) {
            if (error.response.status === 401) {
              toast(t('Token has expired. Please log in again'), {
                icon: '⌛',
                duration: 10000
              });
              handleLogout();
              router.push('/');
              errorMessage = t('Session expired. Redirecting to login...');
            } else {
              errorMessage = error.response.data?.message || `Error: ${error.response.status}`;
            }
          } else if (error.request) {
            errorMessage = t('Network error. Please check your connection.');
          } else {
            errorMessage = error.message;
          }

          return errorMessage;
        }
      },
      {
        style: {
          minWidth: '250px',
        },
        success: {
          duration: 4000,
        },
      }
    );
  };


  if (children) {
    return (
      <Box
        disablegutters="true"
        sx={{
          display: 'block',
          mb: 0.5,
          py: 0,
          px: 3.1
        }}
      >
        {userRole == 'ROLE_USER' ? (
          <>
            <NextLink
              href={'/dashboard'}>
              <Button
                disableRipple
                startIcon={icon}
                sx={{
                  backgroundColor: (theme) => theme.palette.mode === "dark" && !param00 ? "#242a38" : theme.palette.mode === "light" && !param00 ? "#e3f2fd" : '',
                  color: (theme) => theme.palette.mode === "light" && active ? 'secondary.main' : theme.palette.mode === "light" ? 'neutral.500' : theme.palette.mode === "dark" && active ? 'secondary.main' : 'neutral.300',
                  justifyContent: 'flex-start',
                  pl: `${paddingLeft}px`,
                  pr: 2,
                  textAlign: 'left',
                  textTransform: 'none',
                  width: '100%',
                  '&:hover': {
                    backgroundColor: (theme) => theme.palette.mode === "dark" ? "#242a38" : "#e3f2fd",
                  },
                  '& .MuiButton-startIcon': {
                    color: (theme) => theme.palette.mode === "light" && active ? 'secondary.main' : theme.palette.mode === "light" ? 'neutral.500' : theme.palette.mode === "dark" && active ? 'secondary.main' : 'neutral.300',
                  },
                  '& .MuiButton-endIcon': {
                    color: 'neutral.400'
                  }
                }}
              >
                <Box sx={{ flexGrow: 1 }}>
                  {title}
                </Box>
              </Button>
            </NextLink>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                pt: 1
              }}
            >
              <Typography
                sx={{
                  width: '100%',
                  color: 'neutral.400',
                  fontSize: '15px',
                  fontWeight: '600',
                  pl: 1.5,
                  color: (theme) => theme.palette.mode === "dark" ? "white" : "neutral.500",
                }}
              >
                {t('SAP Links')}
              </Typography>
              {enableWorkspaceCreation ? (
                <NextLink
                  href={'../../dashboard/new-workspace'}
                  passHref
                >
                  <IconButton
                    sx={{ mt: '-6px' }}>
                    <Box
                      sx={{
                        display: 'flex',
                        '& img': {
                          width: '100%',
                        },
                      }}
                    >
                      <FontAwesomeIcon icon={faCirclePlus} fontSize='20' color='neutral.400' />
                    </Box>
                  </IconButton>
                </NextLink>
              ) : (
                <></>
              )}
            </Box>
          </>
        ) : userRole === 'ROLE_USER_LICENSE' ? (
          <NextLink
            href={'/dashboard/data-sync-hub'}>
            <Button
              disableRipple
              startIcon={icon}
              sx={{
                backgroundColor: (theme) => theme.palette.mode === "dark" && !param00 ? "#242a38" : theme.palette.mode === "light" && !param00 ? "#e3f2fd" : '',
                color: (theme) => theme.palette.mode === "light" && active ? 'secondary.main' : theme.palette.mode === "light" ? 'neutral.500' : theme.palette.mode === "dark" && active ? 'secondary.main' : 'neutral.300',
                justifyContent: 'flex-start',
                pl: `${paddingLeft}px`,
                pr: 2,
                textAlign: 'left',
                textTransform: 'none',
                width: '100%',
                '&:hover': {
                  backgroundColor: (theme) => theme.palette.mode === "dark" ? "#242a38" : "#e3f2fd",
                },
                '& .MuiButton-startIcon': {
                  color: (theme) => theme.palette.mode === "light" && active ? 'secondary.main' : theme.palette.mode === "light" ? 'neutral.500' : theme.palette.mode === "dark" && active ? 'secondary.main' : 'neutral.300',
                },
                '& .MuiButton-endIcon': {
                  color: 'neutral.400'
                }
              }}
            >
              <Box sx={{ flexGrow: 1 }}>
                {title}
              </Box>
            </Button>
          </NextLink>
        ) : (
          <></>
        )}

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            pt: 1
          }}
        >
          {userRole !== 'ROLE_ADMIN' ? (
            <>
              <Typography sx={{ width: '100%' }}>
                {workspaces?.map((option) => (
                  <div key={option.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <NextLink
                      href={{
                        pathname: `/dashboard/id`,
                        query: { workspaceId: option.id, workspaceName: option.topicPrefix },
                      }}
                      passHref
                    >
                      <MenuItem
                        sx={{
                          borderRadius: '8px',
                          display: 'flex',
                          width: '100%',
                          my: -0.5,
                          color: 'neutral.400',
                          fontSize: '15px',
                          '&:hover': {
                            backgroundColor: '#e3f2fd',
                          },
                        }}
                        component="a"
                      >
                        {option.topicPrefix}
                      </MenuItem>
                    </NextLink>

                    <IconButton onClick={(event) => handleClick(event, option.id, option.topicPrefix)}>
                      <MoreHorizIcon />
                    </IconButton>

                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl) && currentWorkspace.id === option.id}
                      onClose={handleClose}
                    >
                      <MenuItem onClick={handleClose} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <NextLink href={{
                          pathname: `/dashboard/configuration`,
                          query: { workspaceId: option.id, workspaceName: option.topicPrefix },
                        }} passHref>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <SettingsIcon />
                            <span>Configuration</span>
                          </Box>
                        </NextLink>
                      </MenuItem>

                      <Divider />

                      {enableWorkspaceCreation && (
                        <MenuItem
                          onClick={handleDeleteOpen}
                          sx={{ color: 'red', display: 'flex', alignItems: 'center', gap: 1 }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <DeleteIcon />
                            <span>Delete</span>
                          </Box>
                        </MenuItem>
                      )}
                    </Menu>

                    {enableWorkspaceCreation && (
                      <DeleteWorkspace
                        deleteFunc={deleteWorkspace}
                        workspaceName={currentWorkspace.name}
                        open={dialogOpen}
                        onClose={handleDialogClose}
                      />
                    )}
                  </div>
                ))}
              </Typography>
            </>) : (
            <>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {/* New Accordion: Data Sync Hub */}
                <Accordion
                  expanded={expanded}
                  onChange={handleAccordionToggle}
                  sx={{
                    border: "none",
                    boxShadow: "none",
                    "&::before": {
                      display: "none",
                    },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="data-sync-hub-content"
                    id="data-sync-hub-header"
                  >
                    <CloudIcon
                      sx={{
                        color: (theme) =>
                          theme.palette.mode === "light" ? "#5395CB" : "",
                      }}
                    />
                    <Typography
                      sx={{
                        marginLeft: 2,
                        color: (theme) =>
                          theme.palette.mode === "light" ? "#5395CB" : "",
                        fontWeight: "bold",
                      }}
                    >
                      Data Sync Hub
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    {/* Option 1: All Data Sync Hub */}
                    <NextLink href="/dashboard/admin/data-sync-hub" passHref>
                      <MenuItem
                        sx={{
                          color: (theme) =>
                            theme.palette.mode === "light" ? "#5395CB" : "",
                          fontWeight: "bold",
                        }}
                        onClick={() => setExpanded(false)}
                      >
                        All Data Sync Hub
                      </MenuItem>
                    </NextLink>

                    {/* Option 2: Add Data Sync Hub */}
                    <NextLink href="/dashboard/admin/data-sync-hub/add" passHref>
                      <MenuItem
                        sx={{
                          color: (theme) =>
                            theme.palette.mode === "light" ? "#686868" : "",
                          fontWeight: "bold",
                        }}
                        onClick={() => setExpanded(false)}
                      >
                        Add Data Sync Hub
                      </MenuItem>
                    </NextLink>
                  </AccordionDetails>
                </Accordion>

                {/* Users Section converted to a link */}
                <NextLink href="/dashboard/admin/users" passHref>
                  <MenuItem
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      padding: 2,
                      color: (theme) =>
                        theme.palette.mode === "light" ? "#5395CB" : "",
                      fontWeight: "bold",
                    }}
                  >
                    <GroupsIcon
                      sx={{
                        color: (theme) =>
                          theme.palette.mode === "light" ? "#5395CB" : "",
                      }}
                    />
                    <Typography
                      sx={{
                        marginLeft: 2,
                        color: (theme) =>
                          theme.palette.mode === "light" ? "#5395CB" : "",
                        fontWeight: "bold",
                      }}
                    >
                      Users
                    </Typography>
                  </MenuItem>
                </NextLink>
              </Box>
            </>
          )}

        </Box>
      </Box>
    );
  }
};

DashboardSidebarItem.propTypes = {
  active: PropTypes.bool,
  children: PropTypes.node,
  depth: PropTypes.number.isRequired,
  icon: PropTypes.node,
  info: PropTypes.node,
  open: PropTypes.bool,
  path: PropTypes.string,
  title: PropTypes.string.isRequired
};

DashboardSidebarItem.defaultProps = {
  active: false,
  open: false
};
