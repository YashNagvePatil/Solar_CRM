import { Link } from "react-router";
import useAuth from "../features/auth/hooks/useAuth";
import { AUTH_ROUTES } from "../features/auth/ui/auth.constants";

const Navbar = () => {
  const { isAuthenticated, user, logout, loading } = useAuth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <span className="solar-gradient-bg flex h-7 w-7 items-center justify-center rounded-lg text-white">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
          </span>
          <span>
            Solar <span className="solar-gradient-text">CRM</span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-700 sm:gap-6">
          <Link to="/" className="transition hover:text-[#EC5F4A]">
            Home
          </Link>
          <Link
            to={AUTH_ROUTES.ADMIN_LOGIN}
            className="transition hover:text-[#EC5F4A]"
          >
            Admin Login
          </Link>
          <Link
            to={AUTH_ROUTES.DEALER_LOGIN}
            className="transition hover:text-[#EC5F4A]"
          >
            Dealer Login
          </Link>
          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-[#FB7B52]/12 px-2.5 py-1 text-xs font-semibold text-[#E35252]">
                {user.name || user.email} ({user.role})
              </span>
              <button
                type="button"
                onClick={logout}
                disabled={loading}
                className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#E35252] hover:text-[#E35252] disabled:opacity-50"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to={AUTH_ROUTES.ADMIN_REGISTER}
              className="solar-gradient-bg rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition"
            >
              Register
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
