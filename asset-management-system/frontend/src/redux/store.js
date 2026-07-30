import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../auth/authSlice.js";
import themeReducer from "../theme/themeSlice.js";

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    auth:authReducer
  },
});
