import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import authService, { extractApiError } from "../services/auth.service";
import {
  clearAuthError,
  logoutUser,
  setAuthError,
  setAuthLoading,
  setAuthSession,
} from "../state/auth.slice";

export const useAuth = () => {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);

  const clearError = useCallback(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const login = useCallback(
    async ({ email, password, role }) => {
      dispatch(setAuthLoading(true));
      dispatch(clearAuthError());
      try {
        const data = await authService.loginUser({ email, password, role });
        dispatch(
          setAuthSession({
            user: data.user,
            accessToken: data.accessToken,
          })
        );
        return { ok: true, data };
      } catch (error) {
        const message = extractApiError(error, "Unable to sign in");
        dispatch(setAuthError(message));
        return { ok: false, error: message };
      }
    },
    [dispatch]
  );

  const registerAdmin = useCallback(
    async (payload) => {
      dispatch(setAuthLoading(true));
      dispatch(clearAuthError());
      try {
        const data = await authService.registerAdmin(payload);
        dispatch(setAuthLoading(false));
        return { ok: true, data };
      } catch (error) {
        const message = extractApiError(error, "Admin registration failed");
        dispatch(setAuthError(message));
        return { ok: false, error: message };
      }
    },
    [dispatch]
  );

  const registerDealer = useCallback(
    async (payload) => {
      dispatch(setAuthLoading(true));
      dispatch(clearAuthError());
      try {
        const data = await authService.registerDealer(payload);
        dispatch(setAuthLoading(false));
        return { ok: true, data };
      } catch (error) {
        const message = extractApiError(error, "Dealer registration failed");
        dispatch(setAuthError(message));
        return { ok: false, error: message };
      }
    },
    [dispatch]
  );

  const logout = useCallback(async () => {
    dispatch(setAuthLoading(true));
    try {
      await authService.logout();
    } catch {
      // Clear local session even if backend session was already expired.
    } finally {
      dispatch(logoutUser());
    }
  }, [dispatch]);

  return {
    ...auth,
    login,
    registerAdmin,
    registerDealer,
    logout,
    clearError,
  };
};

export default useAuth;
