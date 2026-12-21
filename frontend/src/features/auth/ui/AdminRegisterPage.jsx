import { Link } from "react-router";
import useAuth from "../hooks/useAuth";
import RegisterForm from "./RegisterForm";
import { AUTH_ROUTES } from "./auth.constants";

const AdminRegisterPage = () => {
  const { isAuthenticated, user, logout, loading } = useAuth();

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-surface px-4 py-6 font-body text-on-surface antialiased lg:h-screen">
      {/* Full-Screen Background */}
      <img
        src="/images/Solar Panels Beneath a Radiant Sunset.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-bottom"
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

      {/* Centered Registration Card & Sign-In Switcher */}
      <div className="relative z-10 flex w-full max-w-[440px] flex-col gap-3">
        <article className="flex w-full flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-[0_12px_32px_-12px_rgba(37,24,22,0.08)] sm:p-6">
          <header className="flex flex-col gap-0.5">
            <h1 className="font-headline text-[24px] font-medium leading-8 tracking-[-0.15px] text-on-surface">
              Create your account
            </h1>
            <p className="font-body text-sm leading-[22px] text-on-surface-variant">
              Set up your company workspace in under a minute.
            </p>
          </header>

          <RegisterForm />

          <p className="text-center font-body text-[11px] leading-4 text-pretty text-on-surface-variant">
            Dealers and employees join via email invitation link from their
            Organization Admin.
          </p>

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

        {/* Sign-in Switcher Pill */}
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 self-center rounded-full border border-outline-variant bg-surface-container-lowest px-5 py-1.5 text-center font-body text-xs text-on-surface-variant shadow-sm">
          <span>Already have a workspace?</span>
          <Link
            to={AUTH_ROUTES.ADMIN_LOGIN}
            className="font-label font-medium text-primary underline underline-offset-4 transition-colors duration-150 ease-out hover:text-primary-container"
          >
            Sign in
          </Link>
          <span aria-hidden="true" className="text-outline-variant">
            ·
          </span>
          <Link
            to={AUTH_ROUTES.DEALER_LOGIN}
            className="font-label font-medium text-on-surface transition-colors duration-150 ease-out hover:text-primary"
          >
            Dealer login
          </Link>
        </div>
      </div>
    </main>
  );
};

export default AdminRegisterPage;
