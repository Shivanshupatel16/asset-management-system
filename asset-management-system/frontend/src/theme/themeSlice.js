import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isDark: JSON.parse(localStorage.getItem("darkMode")) || false,
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    toggleDarkMode: (state) => {
      state.isDark = !state.isDark;
      localStorage.setItem("darkMode", JSON.stringify(state.isDark));
      document.documentElement.classList.toggle("dark", state.isDark);
    },

    setTheme: (state, action) => {
      state.isDark = action.payload;
      localStorage.setItem("darkMode", JSON.stringify(state.isDark));
      document.documentElement.classList.toggle("dark", action.payload);
    },
  },
});

export const { toggleDarkMode, setTheme } = themeSlice.actions;
export default themeSlice.reducer;
