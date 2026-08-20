/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import * as React from "react";
import { useState, useEffect } from "react";
import { DatePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import dayjs from 'dayjs';

export const DateRange = ({ initDateChange, endDateChange }) => {
  const [initDateCleared, setInitDateCleared] = useState(false);


  useEffect(() => {
    if (initDateCleared) {
      const timeout = setTimeout(() => {
        setInitDateCleared(false);
      }, 1500);

      return () => clearTimeout(timeout);
    }
    return () => { };
  }, [initDateCleared]);

  const [endDateCleared, setEndDateCleared] = useState(false);

  useEffect(() => {
    if (endDateCleared) {
      const timeout = setTimeout(() => {
        setEndDateCleared(false);
      }, 1500);

      return () => clearTimeout(timeout);
    }
    return () => { };
  }, [endDateCleared]);

  const [initDate, setInitDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [dateRangeError, setDateRangeError] = useState(false);
  const [incompleteDateAlert, setIncompleteDateAlert] = useState(false);

  useEffect(() => {
    if (initDate && endDate && initDate > endDate) {
      setDateRangeError(true);
    } else {
      setDateRangeError(false);
    }
  }, [initDate, endDate]);

  const dateFormatter = (event) => {
    if (
      event == null ||
      event.$M == null ||
      event.$y == null ||
      event.$D == null
    ) {
      initDateChange("");
      return;
    }
    const month = event.$M + 1;
    const filteredMonth = month >= 10 ? month : "0" + month;
    const year = event.$y;
    const day = event.$D;
    const filteredDay = day >= 10 ? day : "0" + day;
    const date = `${year}-${filteredMonth}-${filteredDay}`;
    return date;
  };

  const handleInitDateChange = (event) => {
    const initDate = dateFormatter(event);
    setInitDate(dayjs(event));
    initDateChange(initDate);
  };

  const handleEndDateChange = (event) => {
    const endDate = dateFormatter(event);
    setEndDate(dayjs(event));
    endDateChange(endDate);
  };

  const today = dayjs();
  const todayLastMonth = dayjs().subtract(1, 'month').date(dayjs().date());

  const formattedToday = dateFormatter(today);
  const formattedTodayOfLastMonth = dateFormatter(todayLastMonth);

  useEffect(() => {
    initDateChange(formattedTodayOfLastMonth);
    setInitDate(todayLastMonth);
    endDateChange(formattedToday);
    setEndDate(today);
  }, []);

  return (
    <>
      <Box
        sx={{
          marginLeft: "auto",
          display: "flex",
          flexDirection: "row",
          gap: 2,
        }}
      >
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label={"Start Date"}
            views={["year", "month", "day"]}
            value={initDate || todayLastMonth}
            onChange={(event) => {
              handleInitDateChange(event);
            }}
            slotProps={{
              field: {
                clearable: true,
                onClear: () => setInitDateCleared(true),
              },
            }}
          />
          {initDateCleared && (
            <Alert
              sx={{ position: "absolute", bottom: 0, right: 0 }}
              severity="success"
            >
              Field cleared!
            </Alert>
          )}
          {dateRangeError && (
            <Alert
              sx={{ position: "absolute", bottom: 0, right: 0 }}
              severity="error"
            >
              The start date cannot be greater than the end date.
            </Alert>
          )}
        </LocalizationProvider>

        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label={"End Date"}
            views={["year", "month", "day"]}
            value={endDate || today}
            onChange={(event) => {
              handleEndDateChange(event);
            }}
            slotProps={{
              field: {
                clearable: true,
                onClear: () => setEndDateCleared(true),
              },
            }}
          />
          {endDateCleared && (
            <Alert
              sx={{ position: "absolute", bottom: 0, right: 0 }}
              severity="success"
            >
              Field cleared!
            </Alert>
          )}
          {incompleteDateAlert && (
            <Alert
              sx={{ position: "absolute", bottom: 0, right: 0 }}
              severity="warning"
            >
              Both fields must be filled.
            </Alert>
          )}
        </LocalizationProvider>
      </Box>
    </>
  );
};
