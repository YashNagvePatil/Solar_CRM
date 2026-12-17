import { Link } from "react-router";
import useAuth from "../../auth/hooks/useAuth";
import { AUTH_ROUTES } from "../../auth/ui/auth.constants";

const PORTAL_CARDS = [
  {
    title: "Admin Login",
    description: "Sign in to manage organizations, teams, and dealers.",
    to: AUTH_ROUTES.ADMIN_LOGIN,
    badge: "Admin",
  },
  {
    title: "Admin Register",
    description: "Create an administrator account for your Solar CRM.",
    to: AUTH_ROUTES.ADMIN_REGISTER,
    badge: "Admin",
  },
  {
    title: "Dealer Login",
    description: "Access your dealer leads, quotes, and installation updates.",
    to: AUTH_ROUTES.DEALER_LOGIN,
    badge: "Dealer",
  },
  {
    title: "Dealer Register",
    description: "Register a new dealer partner (requires Admin session).",
    to: AUTH_ROUTES.DEALER_REGISTER,
    badge: "Dealer",
  },
];

const HomePage = () => {
  const { isAuthenticated, user, logout, loading } = useAuth();

  return (
    <section className="mx-auto max-w-4xl py-8 sm:py-12">
      <div className="text-center">
        <span className="inline-flex items-center rounded-full bg-[#FB7B52]/12 px-3 py-1 text-xs font-semibold text-[#E35252]">
          Solar CRM Platform
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Welcome to Solar <span className="solar-gradient-text">CRM</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 sm:text-base">
          Choose your portal below to sign in or register an Admin or Dealer
          account.
        </p>

        {isAuthenticated && user && (
          <div className="mx-auto mt-6 flex max-w-md flex-col items-center justify-between gap-3 rounded-xl border border-[#FB7B52]/30 bg-white p-4 shadow-xs sm:flex-row">
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-900">
                Signed in as {user.name || user.email}
              </p>
              <p className="text-xs text-slate-500">
                Role: <span className="font-semibold uppercase text-[#E35252]">{user.role}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              disabled={loading}
              className="solar-gradient-bg cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-60"
            >
              {loading ? "Signing out..." : "Logout"}
            </button>
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {PORTAL_CARDS.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-[#FB7B52]/60 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#FB7B52]/12 px-2.5 py-0.5 text-xs font-semibold text-[#E35252]">
                {card.badge}
              </span>
              <span className="text-sm font-semibold text-slate-400 transition group-hover:text-[#EC5F4A]">
                &rarr;
              </span>
            </div>
            <h2 className="mt-3 text-lg font-bold text-slate-900">
              {card.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{card.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default HomePage;
