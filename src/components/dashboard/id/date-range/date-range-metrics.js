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

const today = dayjs();
const todayLastMonth = dayjs().subtract(1, 'month');

const formatDate = (date) => {
  if (!date) return null;
  return dayjs(date).format('YYYY-MM-DD');
};


export const DateRange = ({ initDateChange, endDateChange }) => {
  const [initDate, setInitDate] = useState(todayLastMonth);
  const [endDate, setEndDate] = useState(today);

  const [dateRangeError, setDateRangeError] = useState(false);
  const [incompleteDateAlert, setIncompleteDateAlert] = useState(false);

  useEffect(() => {
    initDateChange(formatDate(initDate));
    endDateChange(formatDate(endDate));
  }, []);

  useEffect(() => {
    if (initDate && endDate && initDate.isAfter(endDate)) {
      setDateRangeError(true);
    } else {
      setDateRangeError(false);
    }

    if ((initDate && !endDate) || (!initDate && endDate)) {
      setIncompleteDateAlert(true);
    } else {
      setIncompleteDateAlert(false);
    }
  }, [initDate, endDate]);

  const handleInitDateChange = (newDate) => {
    setInitDate(newDate);
    initDateChange(formatDate(newDate));
  };

  const handleEndDateChange = (newDate) => {
    setEndDate(newDate);
    endDateChange(formatDate(newDate));
  };

  return (
    <>
      <Box
        sx={{
          marginLeft: "auto",
          display: "flex",
          flexDirection: "row",
          gap: 2,
          position: "relative",
        }}
      >
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label={"Start Date"}
            views={["year", "month", "day"]}
            value={initDate}
            onChange={handleInitDateChange}
            slotProps={{
              field: { clearable: true },
            }}
          />
          <DatePicker
            label={"End Date"}
            views={["year", "month", "day"]}
            value={endDate}
            onChange={handleEndDateChange}
            slotProps={{
              field: { clearable: true },
            }}
          />
        </LocalizationProvider>
      </Box>

      {dateRangeError && (
        <Alert
          sx={{ position: "absolute", bottom: -50, right: 0, zIndex: 10 }}
          severity="error"
        >
          The start date cannot be greater than the end date.
        </Alert>
      )}

      {incompleteDateAlert && !dateRangeError && (
        <Alert
          sx={{ position: "absolute", bottom: -50, right: 0, zIndex: 10 }}
          severity="warning"
        >
          Both fields must be filled.
        </Alert>
      )}
    </>
  );
};