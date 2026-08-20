/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { configureStore } from "@reduxjs/toolkit"
import selectSection from "../slices/chat"

export const store = configureStore({
  reducer: {
    section: selectSection
  },
  devTools: process.env.REACT_APP_ENABLE_REDUX_DEV_TOOLS === 'true'
})
