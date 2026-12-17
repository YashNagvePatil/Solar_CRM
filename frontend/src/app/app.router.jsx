import { createBrowserRouter, Navigate } from "react-router";
import {
  AdminLoginPage,
  AdminRegisterPage,
  DealerLoginPage,
  DealerRegisterPage,
} from "../features/auth/pages";
import { AUTH_ROUTES } from "../features/auth/ui/auth.constants";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to={AUTH_ROUTES.ADMIN_LOGIN} replace />,
  },
  {
    path: AUTH_ROUTES.ADMIN_LOGIN,
    element: <AdminLoginPage />,
  },
  {
    path: AUTH_ROUTES.ADMIN_REGISTER,
    element: <AdminRegisterPage />,
  },
  {
    path: AUTH_ROUTES.DEALER_LOGIN,
    element: <DealerLoginPage />,
  },
  {
    path: AUTH_ROUTES.DEALER_REGISTER,
    element: <DealerRegisterPage />,
  },
  {
    path: "/login",
    element: <Navigate to={AUTH_ROUTES.ADMIN_LOGIN} replace />,
  },
  {
    path: "/register",
    element: <Navigate to={AUTH_ROUTES.ADMIN_REGISTER} replace />,
  },
  {
    path: "/admin/login",
    element: <Navigate to={AUTH_ROUTES.ADMIN_LOGIN} replace />,
  },
  {
    path: "/admin/register",
    element: <Navigate to={AUTH_ROUTES.ADMIN_REGISTER} replace />,
  },
  {
    path: "/dealer/login",
    element: <Navigate to={AUTH_ROUTES.DEALER_LOGIN} replace />,
  },
  {
    path: "/dealer/register",
    element: <Navigate to={AUTH_ROUTES.DEALER_REGISTER} replace />,
  },
  {
    path: "*",
    element: <Navigate to={AUTH_ROUTES.ADMIN_LOGIN} replace />,
  },
]);

export default router;
