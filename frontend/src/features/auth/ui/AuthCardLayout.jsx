import { Link } from "react-router";
import useAuth from "../hooks/useAuth";
import { AUTH_ROUTES } from "./auth.constants";

const AuthCardLayout = ({
  role,
  mode = "login",
  title,
  subtitle,
  children,
  footer,
  backgroundImage = "/images/Solar-Powered Sunset Retreat.png",
}) => {
  const { isAuthenticated, user, logout, loading } = useAuth();

  const isAdmin = role === "admin";
  const isLogin = mode === "login";

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-surface px-4 py-6 font-body text-on-surface antialiased lg:h-screen">
      {/* Full-Screen Background Image */}
      <img
        src={backgroundImage}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Back to Home Button */}
      <Link
        to="/"
        className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest/95 px-3.5 py-1.5 font-label text-xs font-medium text-on-surface shadow-sm backdrop-blur-sm transition-colors duration-150 ease-out hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:top-6 sm:left-6"
      >
        <span
          className="material-symbols-outlined text-[15px]"
          aria-hidden="true"
        >
          arrow_back
        </span>
        <span>Back to home</span>
      </Link>

      {/* Centered Card & Switcher Pill */}
      <div className="relative z-10 flex w-full max-w-[440px] flex-col gap-3">
        <article className="flex w-full flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-[0_12px_32px_-12px_rgba(37,24,22,0.14)] sm:p-6">
          {/* Brand Header */}
          <header className="flex flex-col gap-3">
            <Link
              to="/"
              className="inline-flex w-fit items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-on-primary">
                <span
                  className="material-symbols-outlined text-[16px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  wb_sunny
                </span>
              </span>
              <span className="flex items-baseline gap-1">
                <span className="font-title text-[16px] font-medium leading-6 text-on-surface">
                  Helios
                </span>
                <span className="font-body text-xs leading-4 text-on-surface-variant">
                  Solar CRM
                </span>
              </span>
            </Link>

            <div className="flex flex-col gap-0.5">
              <h1 className="font-headline text-[24px] font-medium leading-8 tracking-[-0.15px] text-on-surface">
                {title}
              </h1>
              {subtitle && (
                <p className="font-body text-sm leading-[20px] text-on-surface-variant">
                  {subtitle}
                </p>
              )}
            </div>
          </header>

          {/* Admin / Dealer Switcher Tabs (Login only) */}
          {isLogin && (
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-outline-variant bg-surface-container-low p-1">
              <Link
                to={AUTH_ROUTES.ADMIN_LOGIN}
                aria-current={isAdmin ? "page" : undefined}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 font-label text-xs font-medium leading-4 transition-colors duration-150 ease-out ${
                  isAdmin
                    ? "bg-primary text-on-primary shadow-sm"
                    : "text-on-surface-variant hover:bg-surface-container-lowest hover:text-on-surface"
                }`}
              >
                <span
                  className="material-symbols-outlined text-[14px]"
                  aria-hidden="true"
                >
                  shield_person
                </span>
                <span>Admin</span>
              </Link>

              <Link
                to={AUTH_ROUTES.DEALER_LOGIN}
                aria-current={!isAdmin ? "page" : undefined}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 font-label text-xs font-medium leading-4 transition-colors duration-150 ease-out ${
                  !isAdmin
                    ? "bg-primary text-on-primary shadow-sm"
                    : "text-on-surface-variant hover:bg-surface-container-lowest hover:text-on-surface"
                }`}
              >
                <span
                  className="material-symbols-outlined text-[14px]"
                  aria-hidden="true"
                >
                  storefront
                </span>
                <span>Dealer</span>
              </Link>
            </div>
          )}

          {/* Form Content */}
          {children}

          {/* Subtle Note inside Card */}
          {!isAdmin && isLogin && (
            <p className="text-center font-body text-[11px] leading-4 text-pretty text-on-surface-variant">
              New dealer? Join using the email invitation link sent by your
              Organization Admin.
            </p>
          )}

          {isAuthenticated && user && (
            <div className="flex flex-wrap items-center justify-center gap-2 border-t border-outline-variant pt-2.5 font-body text-[11px] text-on-surface-variant">
              <span>Signed in as {user.name || user.email}</span>
              <button
                type="button"
                onClick={logout}
                disabled={loading}
                className="cursor-pointer font-label font-medium text-primary underline underline-offset-4 hover:text-primary-container disabled:opacity-50"
              >
                Logout
              </button>
            </div>
          )}
        </article>

        {/* Bottom Switcher Pill */}
        {footer && (
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 self-center rounded-full border border-outline-variant bg-surface-container-lowest px-5 py-1.5 text-center font-body text-xs text-on-surface-variant shadow-sm">
            {footer}
          </div>
        )}
      </div>
    </main>
  );
};

export default AuthCardLayout;
