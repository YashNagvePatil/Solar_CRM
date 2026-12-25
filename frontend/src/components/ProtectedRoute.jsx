import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router";
import useAuth from "../features/auth/hooks/useAuth";
import { AUTH_ROUTES } from "../features/auth/ui/auth.constants";

export const ROLE_HOME_ROUTES = {
  admin: "/admin/dashboard",
  employee: "/employee/dashboard",
  dealer: "/dealer/dashboard",
};

export const ROLE_LOGIN_ROUTES = {
  admin: AUTH_ROUTES.ADMIN_LOGIN,
  employee: AUTH_ROUTES.EMPLOYEE_LOGIN,
  dealer: AUTH_ROUTES.DEALER_LOGIN,
};

/**
 * Protects routes by verifying the user's access token with the backend (/auth/me)
 * and strictly enforcing allowedRoles.
 *
 * - Missing / invalid / expired token → clears session & redirects to login page.
 * - Valid token with a DIFFERENT role → redirects to that user's own dashboard
 *   (e.g. an Admin cannot access /employee/* or /dealer/* routes).
 */
const ProtectedRoute = ({ allowedRoles = [], redirectTo, children }) => {
  const location = useLocation();
  const { verifySession } = useAuth();

  const [status, setStatus] = useState("checking"); // "checking" | "authorized" | "unauthenticated" | "forbidden"
  const [verifiedRole, setVerifiedRole] = useState(null);

  const allowedKey = allowedRoles
    .map((role) => String(role).toLowerCase())
    .sort()
    .join(",");

  useEffect(() => {
    let active = true;

    const checkAccess = async () => {
      setStatus("checking");
      const result = await verifySession();
      if (!active) return;

      if (!result.ok || !result.user?.role) {
        setVerifiedRole(null);
        setStatus("unauthenticated");
        return;
      }

      const role = String(result.user.role).toLowerCase();
      setVerifiedRole(role);

      const allowedList = allowedKey ? allowedKey.split(",") : [];
      if (allowedList.length > 0 && !allowedList.includes(role)) {
        setStatus("forbidden");
        return;
      }

      setStatus("authorized");
    };

    checkAccess();
    return () => {
      active = false;
    };
  }, [allowedKey, verifySession]);

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-6">
        <div className="flex items-center gap-3 rounded-2xl border border-outline-variant bg-surface-container-lowest px-6 py-4 shadow-sm">
          <span
            className="material-symbols-outlined animate-spin text-[20px] text-primary"
            aria-hidden="true"
          >
            progress_activity
          </span>
          <span className="font-body text-sm text-on-surface-variant">
            Verifying access...
          </span>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    const primaryRole = allowedRoles[0]
      ? String(allowedRoles[0]).toLowerCase()
      : "admin";
    const loginPath =
      redirectTo || ROLE_LOGIN_ROUTES[primaryRole] || AUTH_ROUTES.ADMIN_LOGIN;

    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (status === "forbidden") {
    const homePath =
      ROLE_HOME_ROUTES[verifiedRole] || AUTH_ROUTES.ADMIN_LOGIN;
    return <Navigate to={homePath} replace />;
  }

  return children;
};

export default ProtectedRoute;
