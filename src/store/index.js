import { configureStore } from "@reduxjs/toolkit"
import selectSection from "../slices/chat"

export const store = configureStore({
  reducer: {
    section: selectSection
  },
  devTools: process.env.REACT_APP_ENABLE_REDUX_DEV_TOOLS === 'true'
})
