/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { Box, Button, TextField, Tooltip, Typography, Card, Stack } from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import AddIcon from "@mui/icons-material/Add";
import { useSettings } from "../../../hooks/use-settings";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import InputAdornment from "@mui/material/InputAdornment";
import SearchIcon from "@mui/icons-material/Search";
import { AppBar, Tabs, Tab, Snackbar } from "@mui/material";
import EditIcon from '@mui/icons-material/Edit';
import IconButton from '@mui/material/IconButton';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import NextLink from 'next/link';
import { OCEditCustomer } from "./edit-customers/oc-edit-customers";
import axios from "axios";
import toast from "react-hot-toast";
import { useMounted } from "../../../hooks/use-mounted";
import { PaginationActions } from "../id/logs-errors/oc-id-workspace-logs-errors";
import { useRouter } from 'next/router';
import { t } from "i18next";

export const OCCustomers = () => {
  const getValues = (settings) => ({
    theme: settings.theme,
  });
  const [theme, setTheme] = useState("");
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));
  const [rows, setRows] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [customerSortOrder, setCustomerSortOrder] = useState("desc");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5);
  const [canLoadMore, setCanLoadMore] = useState(true);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [value, setValue] = useState(0);
  const [totalPages, setTotalPages] = useState('');

  const enableUserCreation = process.env.NEXT_PUBLIC_SMTP_ENABLED === 'true';

  const router = useRouter();

  useEffect(() => {
    const handleRouteChange = (url) => {
      if (url === "/dashboard/admin/users") {
        setCustomerComponent("customers");
      }
    };

    router.events.on('routeChangeComplete', handleRouteChange);

    return () => {
      router.events.off('routeChangeComplete', handleRouteChange);
    };
  }, [router.events]);



  const handleNextPageChange = () => {
    if (canLoadMore) {
      setPage(page + 1);
    }
  };

  const handlePrevPageChange = () => {
    if (page > 0) {
      setPage(page - 1);
    }
  };

  const handleSizeChange = (newSize) => {
    setSize(newSize);
  };

  const isMounted = useMounted();

  const config = {
    headers: { Authorization: `Bearer ${localStorage.getItem("token_oc")}` },
  };

  const handleStatusFilterChange = (status) => {
    setStatusFilter(status)
  }

  const handleSortOrderChange = (order) => {
    setCustomerSortOrder(order);
  };

  useEffect(() => {
    setValues(getValues(settings));
  }, [settings]);

  const navigateToUserDetails = (row) => {
    sessionStorage.setItem('currentUserInfo', JSON.stringify(row));
    router.push('/dashboard/admin/users/user');
  };

  const columns = [
    {
      field: "firstName",
      headerName: "NAME",
      flex: 1,
      minWidth: 100,
      renderCell: (params) => {
        let status = params.row.statusAccount;
        let customerName;

        switch (status) {
          case "PENDING":
            customerName = (
              <Box>
                <Typography variant="h6">
                  {`${params.row.firstName} ${params.row.lastName}`}
                </Typography>
                <Typography variant="body2">{params.row.email}</Typography>
              </Box>
            )
            break;

          default:
            customerName = (
              <Box>
                <Typography variant="h6"><a
                  style={{
                    cursor: "pointer",
                  }}
                  onClick={() => changeCustomerComponent('customersDetails', params.row)}>
                  {`${params.row.firstName} ${params.row.lastName}`}</a></Typography>
                <Typography variant="body2">{params.row.email}</Typography>
              </Box>
            )
        }

        return customerName;
      }
    },
    {
      field: "phone",
      headerName: "PHONE",
      flex: 0.5,
      minWidth: 100,

    },
    {
      field: "companyname",
      headerName: "COMPANY",
      flex: 0.5,
      minWidth: 100,

    },
    {
      field: "countryName",
      headerName: "COUNTRY",
      flex: 0.5,
      minWidth: 100,

    },
    {
      field: "statusAccount",
      headerName: "STATUS",
      flex: 0.5,
      minWidth: 100,
      headerAlign: "center", // Centra el título de la columna
      renderCell: (params) => {
        let status = params.row.statusAccount;
        let statusClassName = '';

        // Asignación de clases
        if (status) {
          const s = status.toLowerCase();
          if (s === 'pending') statusClassName = 'pending-status-div';
          else if (s === 'active') statusClassName = 'active-status-div';
          else if (s === 'inactive') statusClassName = 'inactive-status-div';
        }

        return (
          // Este Box centra el componente dentro de la celda de 80px
          <Box
            sx={{
              width: "100%",
              height: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center"
            }}
          >
            <div className={statusClassName}>
              {status}
            </div>
          </Box>
        );
      }
    },
    {
      field: "actions",
      headerName: "ACTIONS",
      width: "180",
      headerAlign: "center",
      align: "center",
      type: "actions",
      renderCell: (params) => {
        let button;

        switch (params.row.statusAccount) {
          case "PENDING":
            button = (
              <Tooltip title="Click to see customer details">
                <IconButton
                  onClick={() => navigateToUserDetails(params.row)}
                >
                  <ArrowForwardIcon />
                </IconButton>
              </Tooltip>
            );
            break;
          case "ACTIVE":
            button = (
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <IconButton
                  onClick={() => changeCustomerComponent('editCustomer', params.row)}
                >
                  <EditIcon />
                </IconButton>
                <Tooltip title="Click to see customer details">
                  <IconButton
                    onClick={() => navigateToUserDetails(params.row)}
                  >
                    <ArrowForwardIcon />
                  </IconButton>
                </Tooltip>
              </div>
            );
            break;
          case "INACTIVE":
            button = (
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <IconButton
                  onClick={() => changeCustomerComponent('editCustomer', params.row)}
                >
                  <EditIcon />
                </IconButton>
                <Tooltip title="Click to see customer details">
                  <IconButton
                    onClick={() => navigateToUserDetails(params.row)}
                  >
                    <ArrowForwardIcon />
                  </IconButton>
                </Tooltip>
              </div>
            );
            break;
        }

        return button;
      },
    },
  ];

  const getAllCustomersApi =
    async (sortOrder, page, size) => {
      axios
        .get(
          `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup/customers?sortOrder=${sortOrder}&page=${page}&size=${size}`,
          config
        )
        .then(async (response) => {
          setCanLoadMore(response.data.allCustomers.length === size);
          setRows(response.data.allCustomers)
          setTotalPages(response.data.totalPages);
        })
        .catch((error) => {
          toast.error(t('An error has ocurred' + error));
        });
    }

  const refreshCustomers = () => {
    getAllCustomersApi(customerSortOrder, page, size);
  };


  const getCustomerByStatus = useCallback(
    async (status, sortOrder, page, size) => {
      axios
        .get(
          `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_AUTH_PATH_API_BASE}/presignup/customersByStatusAccount?statusAccount=${status}&sortOrder=${sortOrder}&page=${page}&size=${size}`,
          config
        )
        .then(async (response) => {
          if (response.data.allCustomers.length === 0) {
            setRows([]);
            return;
          };
          setCanLoadMore(response.data.allCustomers.length === size);
          setRows(response.data.allCustomers);
          setTotalPages(response.data.totalPages);
        })
        .catch((error) => {
          toast.error(t('An error has ocurred' + error));
          setRows([

          ])
        });
    },
    [isMounted]
  );

  useEffect(() => {

    if (statusFilter !== "ALL") {
      getCustomerByStatus(statusFilter, customerSortOrder, page, size)
      return;
    }

    const interval = setInterval(() => {
      getAllCustomersApi(customerSortOrder, page, size);
    }, 10000);

    getAllCustomersApi(customerSortOrder, page, size);

    return () => clearInterval(interval);
  }, [customerSortOrder, statusFilter, page, size]);


  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };


  const handleChange = (event, newValue) => {
    setValue(newValue);
    let statusValue = '';
    let page;
    switch (newValue) {
      case 0:
        statusValue = 'ALL';
        page = 0;
        break;
      case 1:
        statusValue = 'PENDING';
        page = 0;
        break;
      case 2:
        statusValue = 'ACTIVE';
        page = 0;
        break;
      case 3:
        statusValue = 'INACTIVE';
        page = 0;
        break;
      default:
        statusValue = 'ALL';
        page = 0;
    }
    setStatusFilter(statusValue);
    setPage(page);
  };

  const a11yProps = (index) => {
    return {
      id: `simple-tab-${index}`,
      "aria-controls": `simple-tabpanel-${index}`,
    };
  };

  const [searchFilter, setSearchFilter] = useState("");

  const handleSearchFilter = (event) => {
    setSearchFilter(event.target.value);
  };

  const filteredRows = searchFilter
    ? rows.filter((row) =>
      row.firstName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      row.lastName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      row.companyname.toLowerCase().includes(searchFilter.toLowerCase())
    )
    : rows;


  const [customerComponent, setCustomerComponent] = useState("customers");
  const [customerInfo, setcustomerInfo] = useState([]);

  const changeCustomerComponent = (component, customerInfo = []) => {
    setCustomerComponent(component);
    setcustomerInfo(customerInfo)
  };

  return (
    <>
      {customerComponent == "customers" ? (
        <div>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              mb: 4,
              gap: 2
            }}
          >
            <Box>
              <Typography variant="h4" component="h2" fontWeight="bold">Users</Typography>
            </Box>

            {enableUserCreation && (
              <NextLink href={'/dashboard/admin/users/add-user'} passHref>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<AddIcon />}
                  sx={{ width: { xs: '100%', sm: 'auto' } }}
                >
                  Add User
                </Button>
              </NextLink>
            )}
          </Box>

          <Card sx={{
            background: values.theme === "light" ? "#ffffff" : "#111827",
            borderRadius: "10px",
            boxShadow: 10
          }}>
            <AppBar
              position="static"
              elevation={0}
              sx={{
                backgroundColor: 'transparent',
                borderBottom: 1,
                borderColor: values.theme === "light" ? "#e3e4e6" : "#1f2937",
              }}
            >
              <Tabs
                value={value}
                onChange={handleChange}
                indicatorColor="primary"
                textColor="primary"
                variant="scrollable"
                scrollButtons="auto"
                aria-label="tabs for filtering users"
                sx={{ px: { xs: 2, sm: 3 } }}
              >
                <Tab label="All" {...a11yProps(0)} />
                <Tab label="Pending" {...a11yProps(1)} />
                <Tab label="Active" {...a11yProps(2)} />
                <Tab label="Inactive" {...a11yProps(3)} />
              </Tabs>
            </AppBar>

            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              sx={{ p: 2, borderBottom: 1, borderColor: values.theme === "light" ? "#e3e4e6" : "#1f2937" }}
            >
              <TextField
                fullWidth
                placeholder="Search users"
                variant="outlined"
                value={searchFilter}
                onChange={handleSearchFilter}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
              <FormControl sx={{ minWidth: { xs: '100%', md: 200 } }}>
                <InputLabel>Sort by</InputLabel>
                <Select
                  label="Sort by"
                  value={customerSortOrder}
                  onChange={(event) => handleSortOrderChange(event.target.value)}
                >
                  <MenuItem value={"desc"}>Latest update</MenuItem>
                  <MenuItem value={"asc"}>Oldest update</MenuItem>
                </Select>
              </FormControl>
            </Stack>

            <div style={{ height: 400, width: '100%' }}>
              <DataGrid
                rows={filteredRows}
                columns={columns}
                paginationModel={{ page: page, pageSize: size }}
                rowSelection={false}
                disableColumnMenu
                hideFooterPagination
                getRowHeight={() => 80}
                sx={{
                  border: 'none',
                  background: 'transparent',
                  "& .MuiDataGrid-columnHeader": {
                    background: values.theme === "light" ? "#f3f4f6" : "#1f2937",
                  },
                }}
                slots={{
                  footer: () => (
                    <PaginationActions
                      changeSizeFunction={handleSizeChange}
                      prevButtonFunction={handlePrevPageChange}
                      nextButtonFunction={handleNextPageChange}
                      size={size}
                      page={page}
                      totalPages={totalPages}
                      canLoadMore={canLoadMore}
                      rowsLength={filteredRows.length}
                    />
                  ),
                }}
              />
            </div>
          </Card>

          <Snackbar
            open={snackbarOpen}
            autoHideDuration={6000}
            onClose={handleSnackbarClose}
            message="User has been successfully accepted"
          />
        </div>
      ) : (
        <OCEditCustomer config={config} customerInfo={customerInfo} changeCustomerComponent={changeCustomerComponent} refreshCustomers={refreshCustomers} />
      )
      }
    </>
  );
};
