/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { useState } from 'react';
import { styled } from '@mui/material/styles';
import { DocsNavbar } from './docs-navbar';
import { DocsSidebar } from './docs-sidebar';

const DocsLayoutRoot = styled('div')(({ theme }) => ({
  minHeight: 'calc(100vh - 64px)',
  paddingTop: 64,
  [theme.breakpoints.up('lg')]: {
    marginLeft: 256
  }
}));

export const DocsLayout = (props) => {
  const { children } = props;
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <DocsLayoutRoot>
      <DocsNavbar onOpenSidebar={() => setIsSidebarOpen(true)} />
      <DocsSidebar
        onClose={() => setIsSidebarOpen(false)}
        open={isSidebarOpen}
      />
      {children}
    </DocsLayoutRoot>
  );
};
