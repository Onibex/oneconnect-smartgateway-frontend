/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  sectionUpdate: "none",
  msgObj: {}
}

const sectionSlice = createSlice({
  name: 'section',
  initialState,
  reducers: {
    setSectionUpdate: (state, action) => {
      state.sectionUpdate = action.payload
    },
    setMsgObj: (state, action) => {
      state.msgObj = action.payload
    },
    clearMsgObj: state => {
      state.msgObj = initialState.msgObj
    },
  }
})

export const selectSection = state => state.section
export const { setSectionUpdate, setMsgObj, clearMsgObj } = sectionSlice.actions
export default sectionSlice.reducer
