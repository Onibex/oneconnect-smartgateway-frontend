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
