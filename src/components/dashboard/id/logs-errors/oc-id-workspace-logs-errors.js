/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React, { useCallback } from "react";
import axios from "axios";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Stack,
  Link,
  Typography,
  Tooltip,
  InputAdornment,
  IconButton as MuiIconButton,
} from '@mui/material';
import {
  Button,
  IconButton,
  Autocomplete,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useTheme } from '@mui/material/styles';
import { useMediaQuery } from '@mui/material';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import PauseSharpIcon from '@mui/icons-material/PauseSharp';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import DescriptionIcon from '@mui/icons-material/Description';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { DataGrid } from '@mui/x-data-grid';
import { useSettings } from "../../../../hooks/use-settings";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { ExcelExport } from "./oc-id-workspace-logs-erros-excel-export";
import { LogsErrorsEmails } from "./sub-components/logs-errors-emails";
import { format, parseISO, subDays } from 'date-fns';
import { t } from "i18next";
import { useMounted } from "../../../../hooks/use-mounted";
import toast from "react-hot-toast";

/** Fecha por defecto para el filtro: ayer a la hora actual */
const getDefaultStart = () => subDays(new Date(), 1);

// ─── Componente de paginación ─────────────────────────────────
export const PaginationActions = ({
  changeSizeFunction,
  nextButtonFunction,
  prevButtonFunction,
  size,
  page,
  totalPages,
  canLoadMore,
  rowsLength,
}) => {
  const displayPage = page + 1;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 1,
        p: 1,
        width: '100%',
        backgroundColor: (theme) => theme.palette.mode === 'dark' ? '#1a1a2e' : '#e8eaf0',
      }}
    >
      <Typography variant="body2">
        {totalPages === 0
          ? "0 - 0"
          : `${displayPage} - ${totalPages}`}
      </Typography>

      <FormControl sx={{ m: 1, minWidth: 160 }} variant="outlined" size="small">
        <InputLabel id="row-number-label">Rows Number</InputLabel>
        <Select
          labelId="row-number-label"
          label="Rows Number"
          onChange={(event) => changeSizeFunction(event.target.value)}
          value={size}
        >
          <MenuItem value={10}>10</MenuItem>
          <MenuItem value={15}>15</MenuItem>
          <MenuItem value={25}>25</MenuItem>
        </Select>
      </FormControl>

      <IconButton
        onClick={prevButtonFunction}
        disabled={displayPage <= 1}
        sx={{ color: 'primary.main' }}
      >
        <KeyboardArrowLeftIcon fontSize="large" />
      </IconButton>

      <IconButton
        onClick={nextButtonFunction}
        disabled={
          !canLoadMore ||
          rowsLength === 0 ||
          displayPage >= totalPages
        }
        sx={{ color: 'primary.main' }}
      >
        <KeyboardArrowRightIcon fontSize="large" />
      </IconButton>
    </Box>
  );
};

// ─── Componente principal ─────────────────────────────────────
export const OCIdWorkspaceLogsErrors = ({
  workspaceId,
  changeLogsComponent,
}) => {
  const getValues = (settings) => ({
    theme: settings.theme,
  });

  const config = {
    headers: { Authorization: `Bearer ${localStorage.getItem("token_oc")}` },
  };

  const isMounted = useMounted();
  const { settings, saveSettings } = useSettings();
  const enableAddEmailButton = process.env.NEXT_PUBLIC_SMTP_ENABLED === 'true';
  const [values, setValues] = useState(getValues(settings));
  const theme = useTheme();
  const gridBackgroundColor = values.theme === "light" ? "#f3f4f6" : "";

  useEffect(() => {
    setValues(getValues(settings));
  }, [settings]);

  // ─── Estado ───────────────────────────────────────────
  const [kafkaRows, setKafkaRows] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [level, setLevel] = useState("ALL");
  const [source, setSource] = useState("ALL");

  // Fecha/hora por defecto: desde ayer hasta hoy con la hora actual
  const defaultStart = getDefaultStart();
  const defaultEnd = new Date();
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [startTime, setStartTime] = useState(defaultEnd);
  const [endTime, setEndTime] = useState(defaultEnd);

  const [timeMode, setTimeMode] = useState("last");  // "last" | "range"
  const [timeStamp, setTimeStamp] = useState("LAST_SEVEN_DAYS");
  const [disableFilters, setDisableFilters] = useState(false);
  const [playAndPauseButton, setPlayAndPauseButton] = useState("play");
  const [filterKafkaMessage, setFilterKafkaMessage] = useState("");
  const [keywords, setKeywords] = useState([]);
  const [checkEmails, setCheckEmails] = useState("");
  const [canLoadMore, setCanLoadMore] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedLog, setSelectedLog] = useState(null); // log abierto en modal

  const [sortField, setSortField] = useState("timeStamp");
  const [sortDirection, setSortDirection] = useState("desc");

  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // ─── Columnas ─────────────────────────────────────────
  const renderSortableHeader = (field, label) => {
    const isActive = sortField === field;
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
          userSelect: 'none',
          gap: 0.5,
        }}
        onClick={() => {
          if (sortField === field) {
            setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
          } else {
            setSortField(field);
            setSortDirection('asc');
          }
        }}
      >
        <Typography variant="subtitle2" fontWeight="bold">
          {label}
        </Typography>
        {isActive && (
          sortDirection === 'asc'
            ? <ArrowUpwardIcon fontSize="small" />
            : <ArrowDownwardIcon fontSize="small" />
        )}
      </Box>
    );
  };

  const kafkaColumns = [
    {
      field: "timeStamp",
      renderHeader: () => renderSortableHeader("timeStamp", "Time"),
      width: isMobile ? 150 : 250,
      sortable: false,
      renderCell: (params) => (
        <div style={{
          whiteSpace: 'normal',
          wordWrap: 'break-word',
          lineHeight: 'normal',
          padding: 8,
        }}>
          {format(parseISO(params.value), "MMM d, h:mm a")}
        </div>
      ),
    },
    {
      field: "level",
      renderHeader: () => renderSortableHeader("level", "Level"),
      width: 120,
      sortable: false,
      renderCell: (params) => {
        const level = params.value;
        const colorMap = {
          ERROR: '#FF3300',
          WARN: '#FFC000',
          FATAL: '#C00000',
        };
        const bgColor = colorMap[level] || '#888';
        return (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'center',
              height: '100%',
            }}
          >
            <Typography
              variant="caption"
              sx={{
                backgroundColor: bgColor,
                color: '#fff',
                fontWeight: 700,
                px: 1.5,
                py: 0.4,
                borderRadius: '12px',
                textTransform: 'uppercase',
                fontSize: '0.7rem',
                letterSpacing: '0.5px',
                lineHeight: 1.4,
              }}
            >
              {level}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "source",
      renderHeader: () => renderSortableHeader("source", "Source"),
      width: 120,
      sortable: false,
      ...(isMobile && { hide: true }),
      renderCell: (params) => (
        <Typography variant="body2" sx={{ textTransform: 'uppercase', fontWeight: 500 }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "loggerName",
      renderHeader: () => renderSortableHeader("loggerName", "Logger"),
      width: 200,
      sortable: false,
      ...(isMobile && { hide: true }),
    },
    {
      field: "message",
      renderHeader: () => renderSortableHeader("message", "Message"),
      flex: 1,
      minWidth: 200,
      sortable: false,
      renderCell: (params) => {
        const full = params.value || "";
        const truncated = full.length > 150 ? full.substring(0, 250) + "…" : full;
        return (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              height: '100%',
              py: 1,
              px: 1,
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: 700,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: '2',
                WebkitBoxOrient: 'vertical',
                lineHeight: 1.3,
              }}
            >
              {truncated}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "actions",
      renderHeader: () => <Typography variant="subtitle2" fontWeight="bold">Actions</Typography>,
      width: 80,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Tooltip title="View full message" arrow>
          <IconButton size="small" onClick={() => setSelectedLog(params.row)}>
            <DescriptionIcon fontSize="small" />
        </IconButton>
        </Tooltip>
        </Box>
      ),
    },
  ];

  // ─── Formateo de fecha para API (siempre en UTC) ──────
  const formatDateTimeForApi = (date, time) => {
    if (!date) return "";
    const d = new Date(date);
    const y = d.getUTCFullYear();
    const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    if (!time) return `${y}-${mo}-${day} 00:00:00`;
    const t = new Date(time);
    const h = String(t.getUTCHours()).padStart(2, '0');
    const mi = String(t.getUTCMinutes()).padStart(2, '0');
    return `${y}-${mo}-${day} ${h}:${mi}:00`;
  };

  // ─── API call ─────────────────────────────────────────
  const getApiKafkaLogs = useCallback(
    async (page, size, level, source) => {
      if (page < 0) return;

      setDisableFilters(true);

      try {
        let url = `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LOGS_PATH_API_BASE}/search-logs?page=${page}&size=${size}&workspaceId=${workspaceId}&level=${level}&source=${source}&sortBy=timeStamp&sortDirection=desc`;

        if (timeMode === "range") {
          const startDateStr = formatDateTimeForApi(startDate, startTime);
          const endDateStr = formatDateTimeForApi(endDate, endTime);
          if (startDateStr && endDateStr) {
            url += `&startDate=${encodeURIComponent(startDateStr)}&endDate=${encodeURIComponent(endDateStr)}`;
          }
        } else {
          url += `&lastTime=${timeStamp}`;
        }

        const logs = await axios.get(url, config);

        if (!isMounted()) return;

        if (logs.data.empty) {
          setKafkaRows([]);
          setTotalPages(0);
          setCanLoadMore(false);
        } else {
          setKafkaRows(logs.data.content);
          setTotalPages(logs.data.totalPages);
          setCanLoadMore(logs.data.content.length === size);
        }
      } catch (error) {
        if (!isMounted()) return;

        if (error.response && error.response.status === 401) {
          toast(t("Token has expired. Please log in again"), {
            icon: "⌛",
            duration: 10000,
          });
        } else {
          toast.error(t("An error occurred: ") + error);
        }
        setKafkaRows([]);
        setTotalPages(0);
        setCanLoadMore(false);
      } finally {
        if (isMounted()) {
          setDisableFilters(false);
        }
      }
    },
    [workspaceId, isMounted, timeMode, timeStamp, startDate, startTime, endDate, endTime]
  );

  // ─── Handlers ─────────────────────────────────────────
  const handleNextPageChange = () => {
    if (canLoadMore && page + 1 < totalPages) {
      setPage((prev) => prev + 1);
    }
  };

  const handlePrevPageChange = () => {
    setPage((prev) => Math.max(0, prev - 1));
  };

  const handleSizeChange = (newSize) => {
    setSize(newSize);
    setPage(0);
  };

  const handleLevelChange = (newLevel) => {
    setLevel(newLevel);
    setPage(0);
  };

  const handleSourceChange = (e) => {
    setSource(e.target.value);
    setPage(0);
  };

  const handleStartDateChange = (val) => {
    setStartDate(val);
    if (endDate && val && val > endDate) {
      toast.error(t("Start date cannot be after end date"));
      return;
    }
    setPage(0);
  };

  const handleEndDateChange = (val) => {
    setEndDate(val);
    if (startDate && val && val < startDate) {
      toast.error(t("End date cannot be before start date"));
      return;
    }
    setPage(0);
  };

  const handleStartTimeChange = (val) => {
    setStartTime(val);
    setPage(0);
  };

  const handleEndTimeChange = (val) => {
    setEndTime(val);
    setPage(0);
  };

  const handleTimeModeChange = (_event, newMode) => {
    if (newMode !== null) {
      setTimeMode(newMode);
      setPage(0);
    }
  };

  const handleTimeStampChange = (e) => {
    setTimeStamp(e.target.value);
    setPage(0);
  };

  const handleClearDates = () => {
    const now = new Date();
    const yesterday = subDays(now, 1);
    setStartDate(yesterday);
    setEndDate(now);
    setStartTime(now);
    setEndTime(now);
    setPage(0);
  };

  const handleCheckEmails = () => {
    setCheckEmails((prev) => (prev === "" ? "check" : ""));
  };

  // ─── Filtrado + Ordenamiento en frontend ──────────────
  const processedRows = useMemo(() => {
    let rows = filterKafkaMessage
      ? kafkaRows.filter((row) =>
          row.message?.toLowerCase().includes(filterKafkaMessage.toLowerCase())
        )
      : [...kafkaRows];

    rows.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === 'timeStamp') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      } else {
        valA = (valA || '').toString().toLowerCase();
        valB = (valB || '').toString().toLowerCase();
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return rows;
  }, [kafkaRows, filterKafkaMessage, sortField, sortDirection]);

  // ─── Efecto para cargar datos ─────────────────────────
  useEffect(() => {
    getApiKafkaLogs(page, size, level, source);
  }, [page, size, level, source, timeMode, timeStamp, startDate, startTime, endDate, endTime, getApiKafkaLogs]);

  // ─── Polling con play/pause ───────────────────────────
  const handleButtonChange = (playOrPause) => {
    setPlayAndPauseButton(playOrPause);
  };

  const filtersRef = useRef({ page, size, level, source });

  useEffect(() => {
    filtersRef.current = { page, size, level, source };
  }, [page, size, level, source]);

  useEffect(() => {
    if (playAndPauseButton !== 'play') return;

    const pollLogs = () => {
      const {
        page: p,
        size: s,
        level: l,
        source: src,
      } = filtersRef.current;

      getApiKafkaLogs(p, s, l, src);
    };

    const timerId = setInterval(pollLogs, 10000);
    return () => clearInterval(timerId);
  }, [playAndPauseButton, getApiKafkaLogs]);

  // ─── Keywords ─────────────────────────────────────────
  const getApiKeywords = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LOGS_PATH_API_BASE}/all-keywords`,
        config
      );
      if (isMounted()) setKeywords(response.data);
    } catch (error) {
      if (error.response && error.response.status === 401) {
        toast(t("Token has expired. Please log in again"), {
          icon: "⌛",
          duration: 10000,
        });
      } else {
        toast.error(t("An error occurred: ") + error);
      }
    }
  };

  useEffect(() => {
    getApiKeywords();
  }, []);

  // ─── Render ───────────────────────────────────────────
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      {checkEmails === "" ? (
        <Stack spacing={4}>
          <Box>
            <Link
              color="textPrimary"
              component="a"
              href="#"
              sx={{ alignItems: "center", display: "flex" }}
              onClick={() => changeLogsComponent()}
            >
              <FontAwesomeIcon
                icon={faArrowLeft}
                fontSize="small"
                style={{ marginRight: 8 }}
              />
              <Typography variant="subtitle2">Back to metrics</Typography>
            </Link>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h4" component="h1">
              {t("Logs")}
            </Typography>
            {enableAddEmailButton && (
              <Tooltip title={t("Add Email notifications")} arrow>
                <Button
                  variant="outlined"
                  startIcon={<EmailOutlinedIcon />}
                  onClick={handleCheckEmails}
                  sx={{
                    border: "2px solid",
                    borderColor: 'primary.main',
                    textTransform: 'none',
                  }}
                >
                  {t("Add Email")}
                </Button>
              </Tooltip>
            )}
          </Box>

          <Grid container spacing={2} alignItems="center">
            {/* Play/Pause */}
            <Grid item xs="auto">
              <Tooltip
                title={
                  <span>
                    {t("Play to call the last logs every 10 seconds.")}
                    <br />
                    {t("Pause to stop calling the logs.")}
                  </span>
                }
                arrow
              >
                <IconButton
                  variant="outlined"
                  sx={{
                    border: "2px solid",
                    borderColor: 'primary.main',
                  }}
                  onClick={() =>
                    handleButtonChange(
                      playAndPauseButton === 'pause' ? 'play' : 'pause'
                    )
                  }
                >
                  {playAndPauseButton === "pause" ? (
                    <PlayArrowOutlinedIcon color="primary" fontSize="large" />
                  ) : (
                    <PauseSharpIcon color="primary" fontSize="large" />
                  )}
                </IconButton>
              </Tooltip>
            </Grid>

            {/* Search */}
            <Grid item xs={12} sm="auto">
              <Autocomplete
                sx={{ width: { xs: '100%', sm: 300 } }}
                freeSolo
                options={keywords.map((keyword) => keyword.valueKeyWord)}
                value={filterKafkaMessage}
                onInputChange={(_event, newInputValue) => {
                  setFilterKafkaMessage(newInputValue);
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Search"
                    variant="outlined"
                    disabled={disableFilters}
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
            </Grid>

            {/* Time Mode Toggle */}
            <Grid item xs="auto">
              <ToggleButtonGroup
                value={timeMode}
                exclusive
                onChange={handleTimeModeChange}
                size="small"
              >
                <ToggleButton value="last">Last</ToggleButton>
                <ToggleButton value="range">Range</ToggleButton>
              </ToggleButtonGroup>
            </Grid>

            {/* Last Time Select (only when timeMode === "last") */}
            {timeMode === "last" && (
              <Grid item xs={6} sm={4} md="auto">
                <FormControl fullWidth variant="outlined">
                  <InputLabel id="timeStamp-label">Time</InputLabel>
                  <Select
                    value={timeStamp}
                    onChange={handleTimeStampChange}
                    labelId="timeStamp-label"
                    label="Time"
                    disabled={disableFilters}
                  >
                    <MenuItem value="LAST_MINUTE">LAST MINUTE</MenuItem>
                    <MenuItem value="LAST_FIVE_MINUTES">LAST FIVE MINUTES</MenuItem>
                    <MenuItem value="LAST_HOUR">LAST HOUR</MenuItem>
                    <MenuItem value="LAST_SIX_HOURS">LAST SIX HOURS</MenuItem>
                    <MenuItem value="LAST_TWELVE_HOURS">LAST TWELVE HOURS</MenuItem>
                    <MenuItem value="LAST_TWENTYFOUR_HOURS">LAST 24 HOURS</MenuItem>
                    <MenuItem value="LAST_SEVEN_DAYS">LAST 7 DAYS</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            )}

            {/* Level */}
            <Grid item xs={6} sm={4} md="auto">
              <FormControl fullWidth variant="outlined">
                <InputLabel id="level-label">Level</InputLabel>
                <Select
                  value={level}
                  onChange={(e) => handleLevelChange(e.target.value)}
                  labelId="level-label"
                  label="Level"
                  disabled={disableFilters}
                >
                  <MenuItem value="ALL">ALL</MenuItem>
                  <MenuItem value="ERROR">ERROR</MenuItem>
                  <MenuItem value="WARN">WARN</MenuItem>
                  <MenuItem value="FATAL">FATAL</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Source */}
            <Grid item xs={6} sm={4} md="auto">
              <FormControl fullWidth variant="outlined">
                <InputLabel id="source-label">Source</InputLabel>
                <Select
                  value={source}
                  onChange={handleSourceChange}
                  labelId="source-label"
                  label="Source"
                  disabled={disableFilters}
                >
                  <MenuItem value="ALL">ALL</MenuItem>
                  <MenuItem value="PRODUCER">PRODUCER</MenuItem>
                  <MenuItem value="CONSUMER">CONSUMER</MenuItem>
                  <MenuItem value="SAP">SAP</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Date/Time Pickers (only when timeMode === "range") */}
            {timeMode === "range" && (
              <>
                {/* Start Date */}
                <Grid item xs="auto"> 
                  <DatePicker
                    label="Start Date"
                    value={startDate}
                    onChange={handleStartDateChange}
                    disabled={disableFilters}
                    sx={{ width: 175, minWidth: 175 }}
                    slotProps={{
                      textField: {
                        fullWidth: false, 
                        error: startDate && endDate && startDate > endDate,
                        helperText: startDate && endDate && startDate > endDate ? t("Start cannot be after end") : "",
                        size: "small",
                        sx: { width: 175, minWidth: 175 }
                      },
                    }}
                  />
                </Grid>

                {/* Start Time */}
                <Grid item xs="auto">
                  <TimePicker
                    label="Start Time"
                    value={startTime}
                    onChange={handleStartTimeChange}
                    disabled={disableFilters}
                    sx={{ width: 140, minWidth: 140 }}
                    slotProps={{
                      textField: {
                        fullWidth: false,
                        size: "small",
                        sx: { width: 140, minWidth: 140 }
                      }
                    }}
                  />
                </Grid>

            {/* Separator dash */}
            <Grid item xs="auto" sx={{ alignSelf: 'center', px: 0 }}>
              <Typography variant="h6" sx={{ fontWeight: 400, color: 'text.secondary' }}>
                &mdash;
              </Typography>
            </Grid>

                {/* End Date */}
                <Grid item xs="auto">
                  <DatePicker
                    label="End Date"
                    value={endDate}
                    onChange={handleEndDateChange}
                    disabled={disableFilters}
                    sx={{ width: 175, minWidth: 175 }}
                    slotProps={{
                      textField: {
                        fullWidth: false, // Desactivado para que respete el tamaño exacto
                        error: startDate && endDate && endDate < startDate,
                        helperText: startDate && endDate && endDate < startDate ? t("End cannot be before start") : "",
                        size: "small",
                        sx: { width: 175, minWidth: 175 }
                      },
                    }}
                  />
                </Grid>

                {/* End Time */}
                <Grid item xs="auto">
                  <TimePicker
                    label="End Time"
                    value={endTime}
                    onChange={handleEndTimeChange}
                    disabled={disableFilters}
                    sx={{ width: 140, minWidth: 140 }}
                    slotProps={{
                      textField: {
                        fullWidth: false, 
                        size: "small",
                        sx: { width: 140, minWidth: 140 }
                      }
                    }}
                  />
                </Grid>

                {/* Clear Dates */}
                <Grid item xs="auto" sx={{ alignSelf: 'center' }}>
                  <Button variant="text" size="small" onClick={handleClearDates} disabled={disableFilters}>
                    Clear
                  </Button>
                </Grid>
              </>
            )}

            {/* Excel Export */}
            <Grid item xs={12} sm="auto" sx={{ ml: { sm: 'auto' } }}>
              <ExcelExport
                workspaceId={workspaceId}
                config={config}
                outputFile="logs.xlsx"
              />
            </Grid>
          </Grid>

          {/* ─── DataGrid ─── */}
          <Box
            sx={{
              width: '100%',
            }}
          >
            <DataGrid
              autoHeight
              sx={{
                backgroundColor: gridBackgroundColor,
                border: 'none',
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: (theme) => theme.palette.mode === 'dark' ? '#1a1a2e' : '#e8eaf0',
                },
                '& .MuiDataGrid-row': {
                  maxHeight: 'none !important',
                },
              }}
              rows={processedRows}
              columns={kafkaColumns}
              disableColumnFilter
              disableColumnMenu
              hideFooterSelectedRowCount
              hideFooterPagination
              disableRowSelectionOnClick
              getRowHeight={() => 'auto'}
              loading={disableFilters}
              localeText={{
                noRowsLabel: t('No logs found for the selected filters'),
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
                    rowsLength={processedRows.length}
                  />
                ),
              }}
            />
          </Box>

          {/* ─── Modal para mensaje completo ─── */}
          <Dialog
            open={!!selectedLog}
            onClose={() => setSelectedLog(null)}
            maxWidth="md"
            fullWidth
          >
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">Log Details</Typography>
              <MuiIconButton onClick={() => setSelectedLog(null)} size="small">
                <CloseIcon />
              </MuiIconButton>
            </DialogTitle>
            <DialogContent dividers>
              {selectedLog && (
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Timestamp</Typography>
                    <Typography variant="body2">
                      {format(parseISO(selectedLog.timeStamp), "MMM d, yyyy h:mm:ss a")}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Level</Typography>
                    <Typography variant="body2" fontWeight={700}>{selectedLog.level}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Source</Typography>
                    <Typography variant="body2" sx={{ textTransform: 'uppercase' }}>{selectedLog.source}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Logger</Typography>
                    <Typography variant="body2">{selectedLog.loggerName}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Message</Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        backgroundColor: (theme) => theme.palette.mode === 'dark' ? '#1e1e1e' : '#f5f5f5',
                        p: 2,
                        borderRadius: 1,
                        fontFamily: 'monospace',
                        fontSize: '0.85rem',
                        maxHeight: 400,
                        overflow: 'auto',
                      }}
                    >
                      {selectedLog.message}
                    </Typography>
                  </Box>
                </Stack>
              )}
            </DialogContent>
            <DialogActions>
              <Button variant="outlined" size="small" onClick={() => setSelectedLog(null)}>
                Close
              </Button>
            </DialogActions>
          </Dialog>
        </Stack>
      ) : (
        <LogsErrorsEmails
          workspaceId={workspaceId}
          config={config}
          changeEmailsComponent={handleCheckEmails}
        />
      )}
    </LocalizationProvider>
  );
};