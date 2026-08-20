/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React from "react";
import { Box, Typography, Button, Menu, MenuItem, Link } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { KeyboardArrowDown } from "@mui/icons-material";
import SettingsIcon from '@mui/icons-material/Settings';
import NextLink from 'next/link';
import { useTranslation } from "react-i18next";

export const WorkspaceHeader = ({
  onGoBack,
  workspaceName,
  workspaceId,
  addMenuAnchorEl,
  openAddMenu,
  onAddMenuClick,
  onAddMenuClose,
  otelConfig,
  isLoadingOtel,
  askSapConfig,
  isLoadingAskSap,
  kafkaConnectConfig,
  isLoadingKafkaConnect,
  configPath,
  router
}) => {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {onGoBack && (
        <Box sx={{ mb: 1 }}>
          <Link
            component="button"
            color="textPrimary"
            onClick={onGoBack}
            sx={{
              alignItems: "center",
              display: "flex",
              textDecoration: 'none',
              cursor: 'pointer',
              gap: 1,
              '&:hover': {
                textDecoration: 'underline'
              }
            }}
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <Typography variant="subtitle2">{t("Back to list")}</Typography>
          </Link>
        </Box>
      )}

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2
        }}
      >
        <Typography variant="h4" fontWeight={600}>
          {workspaceName}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, width: { xs: '100%', sm: 'auto' }, flexDirection: { xs: 'column', sm: 'row' } }}>
          <Button
            variant="contained"
            size="large"
            onClick={onAddMenuClick}
            endIcon={<KeyboardArrowDown size="small" />}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            {t("Add")}
          </Button>
          <Menu
            anchorEl={addMenuAnchorEl}
            open={openAddMenu}
            onClose={onAddMenuClose}
            MenuListProps={{
              'aria-labelledby': 'add-button',
            }}
          >
            <MenuItem
              onClick={() => {
                onAddMenuClose();
                router.push({
                  pathname: '/dashboard/traceability/add-traceability',
                  query: { workspaceId, workspaceName }
                });
              }}
              disabled={!!otelConfig || isLoadingOtel}
            >
              {otelConfig ? t('Traceability Configured') : `+ ${t('Add Traceability')}`}
            </MenuItem>

            <MenuItem
              onClick={() => {
                onAddMenuClose();
                router.push({
                  pathname: '/dashboard/id/add-ask-sap',
                  query: { workspaceId, workspaceName }
                });
              }}
              disabled={!!askSapConfig || isLoadingAskSap}
            >
              {askSapConfig ? t('Ask Sap Configured') : `+ ${t('Add Ask Sap')}`}
            </MenuItem>

            <MenuItem
              onClick={() => {
                onAddMenuClose();
                router.push({
                  pathname: '/dashboard/id/add-kafka-connect',
                  query: { workspaceId, workspaceName }
                });
              }}
              disabled={!!kafkaConnectConfig || isLoadingKafkaConnect}
            >
              {kafkaConnectConfig ? t('Kafka Connect Configured') : `+ ${t('Configure Kafka Connect')}`}
            </MenuItem>

            <MenuItem
              onClick={() => {
                onAddMenuClose();
                router.push({
                  pathname: '/dashboard/id/add-connector',
                  query: { workspaceId, workspaceName }
                });
              }}
              disabled={!kafkaConnectConfig || isLoadingKafkaConnect}
            >
              + {t('Add Connector')}
            </MenuItem>
          </Menu>
          <NextLink
            href={{
              pathname: configPath,
              query: { workspaceId, workspaceName }
            }}
            passHref
          >
            <Button
              variant="contained"
              size="large"
              startIcon={<SettingsIcon />}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              {t("Configuration")}
            </Button>
          </NextLink>
        </Box>
      </Box>
    </Box>
  );
};
