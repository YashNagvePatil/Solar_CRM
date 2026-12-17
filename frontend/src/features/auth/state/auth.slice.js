import { createSlice } from "@reduxjs/toolkit";
import { tokenStorage } from "../../../api/axios";

const storedUser = tokenStorage.getUser();
const storedToken = tokenStorage.getAccessToken();

const initialState = {
  user: storedUser,
  accessToken: storedToken,
  isAuthenticated: Boolean(storedUser && storedToken),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthLoading: (state, action) => {
      state.loading = action.payload;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
      state.loading = false;
      state.error = null;
    },
    setAuthSession: (state, action) => {
      const { user = null, accessToken = null } = action.payload || {};
      state.user = user;
      state.accessToken = accessToken;
      state.isAuthenticated = Boolean(user && accessToken);
      state.loading = false;
      state.error = null;
    },
    setAuthError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
    logoutUser: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setAuthLoading,
  setUser,
  setAuthSession,
  setAuthError,
  clearAuthError,
  logoutUser,
} = authSlice.actions;

export default authSlice.reducer;
