import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import useAuth from "../hooks/useAuth";
import { validateLoginForm } from "./auth.constants";

const INPUT_CLASS =
  "h-9 w-full rounded-lg border border-outline-variant bg-surface-container-lowest pl-9 pr-3 font-body text-sm leading-5 text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:bg-surface-container-low disabled:text-on-surface-variant";

const LoginForm = ({ role, redirectTo = "/" }) => {
  const navigate = useNavigate();
  const { login, loading, error: apiError, clearError } = useAuth();

  const [values, setValues] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    clearError();
  }, [role, clearError]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (apiError) clearError();
    if (successMessage) setSuccessMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccessMessage("");

    const errors = validateLoginForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const result = await login({
      email: values.email,
      password: values.password,
      role,
    });

    if (result.ok) {
      const roleLabel = role === "admin" ? "Admin" : "Dealer";
      setSuccessMessage(`Signed in as ${roleLabel}. Redirecting...`);
      setTimeout(() => {
        navigate(redirectTo);
      }, 600);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-error/20 bg-error-container px-3 py-2 font-body text-xs leading-4 text-on-error-container"
        >
          <span
            className="material-symbols-outlined shrink-0 text-[15px]"
            aria-hidden="true"
          >
            error
          </span>
          <span>{apiError}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 font-body text-xs leading-4 text-on-surface"
        >
          <span
            className="material-symbols-outlined shrink-0 text-[16px] text-primary"
            aria-hidden="true"
          >
            check_circle
          </span>
          <span>{successMessage}</span>
        </div>
      )}

      {/* Email */}
      <label className="flex w-full flex-col gap-1">
        <span className="font-label text-xs font-medium leading-4 tracking-[0.2px] text-on-surface">
          Work email
        </span>
        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 flex items-center text-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[15px]">mail</span>
          </span>
          <input
            id={`${role}-login-email`}
            name="email"
            type="email"
            required
            inputMode="email"
            autoComplete="email"
            placeholder={
              role === "admin" ? "admin@company.com" : "dealer@company.com"
            }
            value={values.email}
            onChange={handleChange}
            disabled={loading}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? `${role}-login-email-error` : undefined
            }
            className={INPUT_CLASS}
          />
        </div>
        {fieldErrors.email && (
          <span
            id={`${role}-login-email-error`}
            role="alert"
            className="font-body text-[11px] leading-4 text-error"
          >
            {fieldErrors.email}
          </span>
        )}
      </label>

      {/* Password */}
      <label className="flex w-full flex-col gap-1">
        <span className="font-label text-xs font-medium leading-4 tracking-[0.2px] text-on-surface">
          Password
        </span>
        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 flex items-center text-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[15px]">lock</span>
          </span>
          <input
            id={`${role}-login-password`}
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Enter your password"
            value={values.password}
            onChange={handleChange}
            disabled={loading}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? `${role}-login-password-error` : undefined
            }
            className={`${INPUT_CLASS} pr-9`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={loading}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-1 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-on-surface-variant transition-colors duration-150 ease-out hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
          >
            <span
              className="material-symbols-outlined text-[15px]"
              aria-hidden="true"
            >
              {showPassword ? "visibility_off" : "visibility"}
            </span>
          </button>
        </div>
        {fieldErrors.password && (
          <span
            id={`${role}-login-password-error`}
            role="alert"
            className="font-body text-[11px] leading-4 text-error"
          >
            {fieldErrors.password}
          </span>
        )}
      </label>

      <div className="pt-1">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-5 font-label text-sm font-medium leading-5 tracking-[0.1px] text-on-primary transition-colors duration-150 ease-out hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest active:bg-secondary disabled:cursor-not-allowed disabled:opacity-65"
        >
          <span>{loading ? "Signing in..." : "Sign in"}</span>
          {!loading && (
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          )}
        </button>
      </div>
    </form>
  );
};

export default LoginForm;
