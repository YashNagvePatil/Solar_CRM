// import { Link } from "react-router";
// import useAuth from "../hooks/useAuth";
// import { AUTH_ROUTES } from "./auth.constants";

// const AuthCardLayout = ({
//   role,
//   mode,
//   title,
//   subtitle,
//   children,
//   footer,
// }) => {
//   const { isAuthenticated, user, logout, loading } = useAuth();
//   const isAdmin = role === "admin";
//   const isLogin = mode === "login";

//   const loginRoute = isAdmin
//     ? AUTH_ROUTES.ADMIN_LOGIN
//     : AUTH_ROUTES.DEALER_LOGIN;
//   const registerRoute = isAdmin
//     ? AUTH_ROUTES.ADMIN_REGISTER
//     : AUTH_ROUTES.DEALER_REGISTER;
//   const adminTargetRoute = isLogin
//     ? AUTH_ROUTES.ADMIN_LOGIN
//     : AUTH_ROUTES.ADMIN_REGISTER;
//   const dealerTargetRoute = isLogin
//     ? AUTH_ROUTES.DEALER_LOGIN
//     : AUTH_ROUTES.DEALER_REGISTER;

//   return (
//     <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#F7F8FC] px-4 py-8 sm:px-6">
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute -top-28 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(252,158,66,0.18)_0%,rgba(236,95,74,0.08)_45%,transparent_72%)] blur-2xl"
//       />

//       <div className="relative mx-auto w-full max-w-[440px]">
//         <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
//           {/* <Link
//             to="/"
//             className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition hover:text-[#EC5F4A]"
//           >
//             <span aria-hidden="true">&larr;</span>
//             <span>Back to Home</span>
//           </Link> */}

//           {isAuthenticated && user && (
//             <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3 py-1 shadow-xs">
//               <span className="max-w-[140px] truncate font-medium text-slate-700">
//                 {user.name || user.email}
//               </span>
//               <span className="rounded-full bg-[#FB7B52]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#E35252]">
//                 {user.role}
//               </span>
//               <button
//                 type="button"
//                 onClick={logout}
//                 disabled={loading}
//                 className="cursor-pointer font-semibold text-[#E35252] transition hover:underline disabled:opacity-50"
//               >
//                 Logout
//               </button>
//             </div>
//           )}
//         </div>

//         <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_14px_45px_-12px_rgba(15,23,42,0.12)]">
//           <div className="solar-gradient-bg h-1.5 w-full" />

//           <div className="p-6 sm:p-9">
//             <div className="text-center">
//               <Link
//                 to="/"
//                 className="inline-flex items-center justify-center gap-2 focus:outline-none"
//               >
//                 <span className="solar-gradient-bg flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-sm">
//                   <svg
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     className="h-5 w-5"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                     aria-hidden="true"
//                   >
//                     <circle cx="12" cy="12" r="4" />
//                     <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
//                   </svg>
//                 </span>
//                 <span className="text-2xl font-bold tracking-tight text-slate-900">
//                   Solar <span className="solar-gradient-text">CRM</span>
//                 </span>
//               </Link>

//               <h1 className="mt-4 text-xl font-bold text-slate-900 sm:text-2xl">
//                 {title}
//               </h1>
//               {subtitle && (
//                 <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
//               )}
//             </div>

//             {/* Role & Action Navigation Tabs */}
//             <div className="mt-6 space-y-2.5">
//               <div
//                 role="tablist"
//                 aria-label="Portal role"
//                 className="grid grid-cols-2 rounded-xl bg-slate-100 p-1"
//               >
//                 <Link
//                   to={adminTargetRoute}
//                   role="tab"
//                   aria-selected={isAdmin}
//                   className={`rounded-lg py-1.5 text-center text-xs font-semibold transition sm:text-sm ${
//                     isAdmin
//                       ? "bg-white text-slate-900 shadow-xs"
//                       : "text-slate-600 hover:text-slate-900"
//                   }`}
//                 >
//                   Admin Portal
//                 </Link>
//                 <Link
//                   to={dealerTargetRoute}
//                   role="tab"
//                   aria-selected={!isAdmin}
//                   className={`rounded-lg py-1.5 text-center text-xs font-semibold transition sm:text-sm ${
//                     !isAdmin
//                       ? "bg-white text-slate-900 shadow-xs"
//                       : "text-slate-600 hover:text-slate-900"
//                   }`}
//                 >
//                   Dealer Portal
//                 </Link>
//               </div>

//               <div className="grid grid-cols-2 gap-2 text-center text-xs font-medium">
//                 <Link
//                   to={loginRoute}
//                   className={`rounded-lg border py-1.5 transition ${
//                     isLogin
//                       ? "border-[#EC5F4A]/40 bg-[#FB7B52]/10 text-[#E35252]"
//                       : "border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
//                   }`}
//                 >
//                   Login
//                 </Link>
//                 <Link
//                   to={registerRoute}
//                   className={`rounded-lg border py-1.5 transition ${
//                     !isLogin
//                       ? "border-[#EC5F4A]/40 bg-[#FB7B52]/10 text-[#E35252]"
//                       : "border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
//                   }`}
//                 >
//                   Register
//                 </Link>
//               </div>
//             </div>

//             <div className="mt-6">{children}</div>

//             {footer && (
//               <div className="mt-6 space-y-2 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
//                 {footer}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AuthCardLayout;

// import { Link } from "react-router";
// import useAuth from "../hooks/useAuth";
// import { AUTH_ROUTES } from "./auth.constants";

// const AuthCardLayout = ({
//   role,
//   mode,
//   title,
//   subtitle,
//   children,
//   footer,
// }) => {
//   const { isAuthenticated, user, logout, loading } = useAuth();

//   const isAdmin = role === "admin";
//   const isLogin = mode === "login";

//   const loginRoute = isAdmin
//     ? AUTH_ROUTES.ADMIN_LOGIN
//     : AUTH_ROUTES.DEALER_LOGIN;

//   const registerRoute = isAdmin
//     ? AUTH_ROUTES.ADMIN_REGISTER
//     : AUTH_ROUTES.DEALER_REGISTER;

//   const adminTargetRoute = isLogin
//     ? AUTH_ROUTES.ADMIN_LOGIN
//     : AUTH_ROUTES.ADMIN_REGISTER;

//   const dealerTargetRoute = isLogin
//     ? AUTH_ROUTES.DEALER_LOGIN
//     : AUTH_ROUTES.DEALER_REGISTER;

//   return (
//     <div className="flex min-h-screen items-center justify-center bg-[#F7F5F8] px-4 py-5">

//       <div className="w-full max-w-[760px] overflow-hidden rounded-2xl bg-white shadow-[0_12px_35px_rgba(20,20,40,0.15)]">

//         <div className="grid md:grid-cols-[36%_64%]">

//           {/* Left Branding Panel */}
//           <div className="relative flex min-h-[220px] flex-col justify-end overflow-hidden bg-[#222044] p-6 text-white md:min-h-[420px]">

//             <div
//               className="absolute inset-0 bg-cover bg-center"
//               style={{
//                 backgroundImage:
//                   "url('https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=700&q=80')",
//               }}
//             />

//             <div className="absolute inset-0 bg-gradient-to-b from-[#E35252]/65 via-[#30264F]/40 to-[#17152E]/95" />

//             <div className="relative z-10">
//               <svg
//                 viewBox="0 0 48 48"
//                 className="mb-3 h-9 w-9"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.8"
//                 aria-hidden="true"
//               >
//                 <circle cx="24" cy="19" r="8" />
//                 <path d="M24 2v5M24 31v5M7 19h5M36 19h5M12 7l4 4M32 27l4 4M36 7l-4 4M16 27l-4 4M9 39h30M15 34h18M19 29h10" />
//               </svg>

//               <h2 className="text-2xl font-extrabold tracking-tight">
//                 Solar CRM
//               </h2>

//               <p className="mt-2 max-w-[190px] text-xs leading-5 text-white/95">
//                 Manage your solar business, dealers, and operations in one place.
//               </p>

//               <div className="mt-3 h-1 w-12 rounded-full bg-white" />
//             </div>
//           </div>

//           {/* Right Form Panel */}
//           <div className="flex flex-col justify-center p-5 sm:p-7">

//             {/* Logo and Heading */}
//             <div className="text-center">
//               <Link
//                 to="/"
//                 className="inline-flex items-center justify-center gap-2"
//               >
//                 <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#E35252] to-[#FC9E42] text-white">
//                   <svg
//                     viewBox="0 0 24 24"
//                     className="h-5 w-5"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                     aria-hidden="true"
//                   >
//                     <circle cx="12" cy="12" r="4" />
//                     <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
//                   </svg>
//                 </span>

//                 <span className="text-xl font-extrabold tracking-tight text-[#17172D]">
//                   Solar <span className="text-[#E7664F]">CRM</span>
//                 </span>
//               </Link>

//               <h1 className="mt-3 text-2xl font-bold text-[#17172D]">
//                 {title}
//               </h1>

//               {subtitle && (
//                 <p className="mt-1 text-xs text-slate-500">
//                   {subtitle}
//                 </p>
//               )}
//             </div>

//             {/* Admin / Dealer Tabs */}
//             <div className="mt-5 grid grid-cols-2 rounded-lg bg-[#F0F1F5] p-1">
//               <Link
//                 to={adminTargetRoute}
//                 className={`rounded-md px-3 py-2 text-center text-xs font-semibold transition ${
//                   isAdmin
//                     ? "bg-gradient-to-r from-[#E35252] to-[#FC9E42] text-white shadow-sm"
//                     : "text-slate-700 hover:bg-white"
//                 }`}
//               >
//                 ♛ &nbsp; Admin
//               </Link>

//               <Link
//                 to={dealerTargetRoute}
//                 className={`rounded-md px-3 py-2 text-center text-xs font-semibold transition ${
//                   !isAdmin
//                     ? "bg-gradient-to-r from-[#E35252] to-[#FC9E42] text-white shadow-sm"
//                     : "text-slate-700 hover:bg-white"
//                 }`}
//               >
//                 ♙ &nbsp; Dealer
//               </Link>
//             </div>

//             {/* Existing Login / Register Form */}
//             <div className="auth-compact-form mt-5">
//               {children}
//             </div>

//             {/* Footer */}
//             <div className="mt-4 border-t border-slate-100 pt-4 text-center text-xs text-slate-600">
//               {footer || (
//                 isLogin ? (
//                   <p>
//                     Don't have an account?{" "}
//                     <Link
//                       to={registerRoute}
//                       className="font-bold text-[#D95745] hover:text-[#FC9E42]"
//                     >
//                       Register as {isAdmin ? "Admin" : "Dealer"}
//                     </Link>
//                   </p>
//                 ) : (
//                   <p>
//                     Already have an account?{" "}
//                     <Link
//                       to={loginRoute}
//                       className="font-bold text-[#D95745] hover:text-[#FC9E42]"
//                     >
//                       Login as {isAdmin ? "Admin" : "Dealer"}
//                     </Link>
//                   </p>
//                 )
//               )}

//               {isAuthenticated && user && (
//                 <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
//                   <span className="text-slate-500">
//                     {user.name || user.email}
//                   </span>

//                   <button
//                     type="button"
//                     onClick={logout}
//                     disabled={loading}
//                     className="font-semibold text-[#D95745] hover:underline disabled:opacity-50"
//                   >
//                     Logout
//                   </button>
//                 </div>
//               )}
//             </div>

//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AuthCardLayout;

import { Link } from "react-router";
import useAuth from "../hooks/useAuth";
import { AUTH_ROUTES } from "./auth.constants";

const AuthCardLayout = ({ role, mode, title, subtitle, children, footer }) => {
  const { isAuthenticated, user, logout, loading } = useAuth();

  const isAdmin = role === "admin";
  const isLogin = mode === "login";

  const loginRoute = isAdmin
    ? AUTH_ROUTES.ADMIN_LOGIN
    : AUTH_ROUTES.DEALER_LOGIN;

  const registerRoute = isAdmin
    ? AUTH_ROUTES.ADMIN_REGISTER
    : AUTH_ROUTES.DEALER_REGISTER;

  const adminTargetRoute = isLogin
    ? AUTH_ROUTES.ADMIN_LOGIN
    : AUTH_ROUTES.ADMIN_REGISTER;

  const dealerTargetRoute = isLogin
    ? AUTH_ROUTES.DEALER_LOGIN
    : AUTH_ROUTES.DEALER_REGISTER;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F4F8] p-4 sm:p-6">
      {/* Main Card */}
      <div className="grid w-full max-w-[760px] overflow-hidden rounded-2xl bg-white shadow-[0_15px_45px_rgba(23,23,45,0.16)] md:grid-cols-[40%_60%]">
        
        {/* Left Image Panel - 40% */}

        <div className="relative hidden min-h-[420px] overflow-hidden bg-[#222044] md:block">
          <img
            src="/images/solar-panel.png"
            alt="Solar panels at sunset"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-b from-[#30264F]/55 via-[#30264F]/25 to-[#17152E]/75" />

          {/* Text at the TOP */}
          <div className="relative z-10 flex h-full min-h-[420px] flex-col justify-start p-6 pt-10 text-white">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#E35252] to-[#FC9E42]">
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5m0-14.2-1.5 1.5M6.4 17.6l-1.5 1.5" />
              </svg>
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight">
              Solar CRM
            </h2>

            <p className="mt-2 max-w-[210px] text-sm leading-6 text-white/95">
              Manage your solar business, dealers, and operations in one place.
            </p>

            <div className="mt-4 h-1 w-12 rounded-full bg-white" />
          </div>
        </div>

        {/* Right Form Panel - 60% */}
        <div className="flex min-w-0 flex-col justify-center p-5 sm:p-7">
          {/* Logo and Heading */}
          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#E35252] to-[#FC9E42] text-white">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              </span>

              <span className="text-xl font-extrabold tracking-tight text-[#17172D]">
                Solar <span className="text-[#E7664F]">CRM</span>
              </span>
            </Link>

            <h1 className="mt-3 text-2xl font-bold text-[#17172D]">{title}</h1>

            {subtitle && (
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            )}
          </div>

          {/* Admin / Dealer Tabs */}
          <div className="mt-5 grid grid-cols-2 rounded-lg bg-[#F0F1F5] p-1">
            <Link
              to={adminTargetRoute}
              aria-current={isAdmin ? "page" : undefined}
              className={`rounded-md px-3 py-2 text-center text-sm font-semibold transition ${
                isAdmin
                  ? "bg-gradient-to-r from-[#E35252] to-[#FC9E42] text-white shadow-sm"
                  : "text-slate-700 hover:bg-white"
              }`}
            >
              ♛ Admin
            </Link>

            <Link
              to={dealerTargetRoute}
              aria-current={!isAdmin ? "page" : undefined}
              className={`rounded-md px-3 py-2 text-center text-sm font-semibold transition ${
                !isAdmin
                  ? "bg-gradient-to-r from-[#E35252] to-[#FC9E42] text-white shadow-sm"
                  : "text-slate-700 hover:bg-white"
              }`}
            >
              ♙ Dealer
            </Link>
          </div>

          {/* Existing Login / Register Form */}
          <div className="auth-compact-form mt-5">{children}</div>

          {/* Footer */}
          <div className="mt-4 border-t border-slate-100 pt-4 text-center text-xs text-slate-600">
            {footer ||
              (isLogin ? (
                <p>
                  Don't have an account?{" "}
                  <Link
                    to={registerRoute}
                    className="font-bold text-[#D95745] hover:text-[#FC9E42]"
                  >
                    Register as {isAdmin ? "Admin" : "Dealer"}
                  </Link>
                </p>
              ) : (
                <p>
                  Already have an account?{" "}
                  <Link
                    to={loginRoute}
                    className="font-bold text-[#D95745] hover:text-[#FC9E42]"
                  >
                    Login as {isAdmin ? "Admin" : "Dealer"}
                  </Link>
                </p>
              ))}

            {isAuthenticated && user && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <span className="text-slate-500">
                  {user.name || user.email}
                </span>

                <button
                  type="button"
                  onClick={logout}
                  disabled={loading}
                  className="font-semibold text-[#D95745] hover:underline disabled:opacity-50"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthCardLayout;
