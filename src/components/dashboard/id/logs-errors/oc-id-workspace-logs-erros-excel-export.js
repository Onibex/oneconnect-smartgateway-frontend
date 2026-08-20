/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React, { useState } from "react";
import IconButton from "@mui/material/IconButton";
import DownloadSharpIcon from "@mui/icons-material/DownloadSharp";
import { Tooltip } from "@mui/material";
import * as XLSX from "xlsx";
import axios from "axios";

export const ExcelExport = ({
  workspaceId,
  config
}) => {
  const outputExcel = async () => {
    const logsResponse = await axios.get(
      `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LOGS_PATH_API_BASE}/search-logs?page=0&size=1000&workspaceId=${workspaceId}&level=&lastTime=&sortBy=timeStamp&sortDirection=desc`,
      config
    );

    const filteredLogs = logsResponse.data.content.map((log) => ({
      Time: log.timeStamp,
      Level: log.level,
      Source: log.source,
      Logger: log.loggerName,
      Message: log.message,
    }));

    const worksheet = XLSX.utils.json_to_sheet(filteredLogs);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Logs Errors");

    worksheet["!cols"] = [{ wch: 20 }, { wch: 10 }, { wch: 12 }, { wch: 30 }, { wch: 60 }];

    const today = new Date();
    const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const filename = `ONE_CONNECT_LOGS_${dateStr}.xlsx`;

    XLSX.writeFile(workbook, filename, { compression: true });
  };

  return (
    <>
      <div style={{ marginLeft: "auto" }}>
        <Tooltip
          title="Click to export all logs to an Excel file."
          arrow
        >
          <IconButton
            sx={{
              border: "2px solid",
              borderColor: (theme) => theme.palette.primary.main,
            }}
            onClick={async () => {
              await outputExcel();
            }}
          >
            <DownloadSharpIcon color="primary" fontSize="large" />
          </IconButton>
        </Tooltip>
      </div>
    </>
  );
};
