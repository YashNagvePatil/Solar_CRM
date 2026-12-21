import { useEffect, useState } from "react";
import { Link } from "react-router";
import useAuth from "../hooks/useAuth";
import { AUTH_ROUTES, validateRegisterForm } from "./auth.constants";

const INITIAL_VALUES = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

const INPUT_CLASS =
  "h-9 w-full rounded-lg border border-outline-variant bg-surface-container-lowest pl-9 pr-3 font-body text-sm leading-5 text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:bg-surface-container-low disabled:text-on-surface-variant";

const RegisterForm = () => {
  const { registerAdmin, loading, error: apiError, clearError } = useAuth();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [createdAccountEmail, setCreatedAccountEmail] = useState("");

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (apiError) clearError();
    if (createdAccountEmail) setCreatedAccountEmail("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setCreatedAccountEmail("");

    const errors = validateRegisterForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const result = await registerAdmin({
      name: values.name,
      email: values.email,
      phone: values.phone,
      password: values.password,
    });

    if (result.ok) {
      const email = result.data?.user?.email || values.email.trim();
      setValues(INITIAL_VALUES);
      setFieldErrors({});
      setCreatedAccountEmail(email);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <form
        id="registration-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-3"
      >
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

        {/* Full Name */}
        <label className="flex w-full flex-col gap-1">
          <span className="font-label text-xs font-medium leading-4 tracking-[0.2px] text-on-surface">
            Full name
          </span>
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 flex items-center text-on-surface-variant"
            >
              <span className="material-symbols-outlined text-[15px]">
                person
              </span>
            </span>
            <input
              id="full-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder="Maya Lin"
              value={values.name}
              onChange={handleChange}
              disabled={loading}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={
                fieldErrors.name ? "full-name-error" : undefined
              }
              className={INPUT_CLASS}
            />
          </div>
          {fieldErrors.name && (
            <span
              id="full-name-error"
              role="alert"
              className="font-body text-[11px] leading-4 text-error"
            >
              {fieldErrors.name}
            </span>
          )}
        </label>

        {/* Work Email */}
        <label className="flex w-full flex-col gap-1">
          <span className="font-label text-xs font-medium leading-4 tracking-[0.2px] text-on-surface">
            Work email
          </span>
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 flex items-center text-on-surface-variant"
            >
              <span className="material-symbols-outlined text-[15px]">
                mail
              </span>
            </span>
            <input
              id="work-email"
              name="email"
              type="email"
              required
              inputMode="email"
              autoComplete="email"
              placeholder="maya@sunridge.energy"
              value={values.email}
              onChange={handleChange}
              disabled={loading}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? "work-email-error" : undefined
              }
              className={INPUT_CLASS}
            />
          </div>
          {fieldErrors.email && (
            <span
              id="work-email-error"
              role="alert"
              className="font-body text-[11px] leading-4 text-error"
            >
              {fieldErrors.email}
            </span>
          )}
        </label>

        {/* Phone Number (Optional) */}
        <label className="flex w-full flex-col gap-1">
          <span className="font-label text-xs font-medium leading-4 tracking-[0.2px] text-on-surface">
            Phone number{" "}
            <span className="font-normal text-on-surface-variant">
              (optional)
            </span>
          </span>
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 flex items-center text-on-surface-variant"
            >
              <span className="material-symbols-outlined text-[15px]">
                call
              </span>
            </span>
            <input
              id="phone-number"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              value={values.phone}
              onChange={handleChange}
              disabled={loading}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={
                fieldErrors.phone ? "phone-error" : undefined
              }
              className={INPUT_CLASS}
            />
          </div>
          {fieldErrors.phone && (
            <span
              id="phone-error"
              role="alert"
              className="font-body text-[11px] leading-4 text-error"
            >
              {fieldErrors.phone}
            </span>
          )}
        </label>

        {/* Password & Confirm Password Side-by-Side */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex w-full flex-col gap-1">
            <span className="font-label text-xs font-medium leading-4 tracking-[0.2px] text-on-surface">
              Password
            </span>
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 flex items-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[15px]">
                  lock
                </span>
              </span>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Min 6 chars"
                value={values.password}
                onChange={handleChange}
                disabled={loading}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password ? "password-error" : "password-hint"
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
                id="password-error"
                role="alert"
                className="font-body text-[11px] leading-4 text-error"
              >
                {fieldErrors.password}
              </span>
            )}
          </label>

          <label className="flex w-full flex-col gap-1">
            <span className="font-label text-xs font-medium leading-4 tracking-[0.2px] text-on-surface">
              Confirm password
            </span>
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 flex items-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[15px]">
                  lock
                </span>
              </span>
              <input
                id="confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                placeholder="Re-enter"
                value={values.confirmPassword}
                onChange={handleChange}
                disabled={loading}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                aria-describedby={
                  fieldErrors.confirmPassword
                    ? "confirm-password-error"
                    : undefined
                }
                className={`${INPUT_CLASS} pr-9`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                disabled={loading}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="absolute right-1 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-on-surface-variant transition-colors duration-150 ease-out hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
              >
                <span
                  className="material-symbols-outlined text-[15px]"
                  aria-hidden="true"
                >
                  {showConfirmPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <span
                id="confirm-password-error"
                role="alert"
                className="font-body text-[11px] leading-4 text-error"
              >
                {fieldErrors.confirmPassword}
              </span>
            )}
          </label>
        </div>

        <span
          id="password-hint"
          className="-mt-1.5 font-body text-[11px] leading-4 text-on-surface-variant"
        >
          Use 6 or more characters with a mix of letters and numbers.
        </span>

        {/* Primary Submit Action */}
        <div className="pt-1">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-5 font-label text-sm font-medium leading-5 tracking-[0.1px] text-on-primary transition-colors duration-150 ease-out hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest active:bg-secondary disabled:cursor-not-allowed disabled:opacity-65"
          >
            <span>{loading ? "Creating account..." : "Create workspace"}</span>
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

      {/* Confirmation State */}
      {createdAccountEmail && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-outline-variant bg-surface-container-low p-3"
        >
          <span
            className="material-symbols-outlined shrink-0 text-[16px] text-primary"
            aria-hidden="true"
          >
            check_circle
          </span>
          <div className="flex flex-col">
            <span className="font-label text-xs font-medium leading-4 text-on-surface">
              Account created successfully
            </span>
            <span className="font-body text-[11px] leading-4 text-on-surface-variant">
              <span className="text-on-surface">{createdAccountEmail}</span> is
              ready.{" "}
              <Link
                to={AUTH_ROUTES.ADMIN_LOGIN}
                className="font-medium text-primary underline underline-offset-4 hover:text-primary-container"
              >
                Sign in
              </Link>
              .
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegisterForm;
