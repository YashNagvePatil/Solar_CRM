import { useEffect, useState } from "react";
import { Link } from "react-router";
import useAuth from "../hooks/useAuth";
import AuthAlert from "./AuthAlert";
import AuthInput from "./AuthInput";
import AuthSubmitButton from "./AuthSubmitButton";
import { AUTH_ROUTES, validateRegisterForm } from "./auth.constants";

const INITIAL_VALUES = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

const RegisterForm = ({ role }) => {
  const {
    isAuthenticated,
    user,
    registerAdmin,
    registerDealer,
    loading,
    error: apiError,
    clearError,
  } = useAuth();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    clearError();
  }, [role, clearError]);

  const isDealer = role === "dealer";
  const isAdminAuthenticated = isAuthenticated && user?.role === "admin";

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

    const errors = validateRegisterForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const action = isDealer ? registerDealer : registerAdmin;
    const result = await action({
      name: values.name,
      email: values.email,
      phone: values.phone,
      password: values.password,
    });

    if (result.ok) {
      const createdEmail = result.data?.user?.email || values.email;
      setValues(INITIAL_VALUES);
      setFieldErrors({});
      setSuccessMessage(
        isDealer
          ? `Dealer account (${createdEmail}) created successfully.`
          : `Admin account (${createdEmail}) registered successfully. You can now sign in.`
      );
    }
  };

  const loginTarget = isDealer
    ? AUTH_ROUTES.DEALER_LOGIN
    : AUTH_ROUTES.ADMIN_LOGIN;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {isDealer && !isAdminAuthenticated && (
        <AuthAlert variant="info">
          <p className="font-medium">Admin session required for Dealer registration</p>
          <p className="mt-0.5 text-xs text-amber-800/90">
            Only an authenticated Admin can register new dealers.{" "}
            <Link
              to={AUTH_ROUTES.ADMIN_LOGIN}
              className="font-semibold text-[#E35252] underline-offset-2 hover:underline"
            >
              Sign in as Admin
            </Link>
          </p>
        </AuthAlert>
      )}

      <AuthAlert variant="error" message={apiError} />

      {successMessage && (
        <AuthAlert variant="success">
          <p className="font-medium">{successMessage}</p>
          <p className="mt-1 text-xs">
            <Link
              to={loginTarget}
              className="font-semibold text-emerald-900 underline underline-offset-2"
            >
              Go to {isDealer ? "Dealer Login" : "Admin Login"} &rarr;
            </Link>
          </p>
        </AuthAlert>
      )}

      <AuthInput
        id={`${role}-register-name`}
        name="name"
        type="text"
        label="Full Name"
        placeholder={isDealer ? "Enter dealer full name" : "Enter admin full name"}
        autoComplete="name"
        value={values.name}
        onChange={handleChange}
        error={fieldErrors.name}
        disabled={loading}
        required
      />

      <AuthInput
        id={`${role}-register-email`}
        name="email"
        type="email"
        label="Email Address"
        placeholder="Enter email address"
        autoComplete="email"
        value={values.email}
        onChange={handleChange}
        error={fieldErrors.email}
        disabled={loading}
        required
      />

      <AuthInput
        id={`${role}-register-phone`}
        name="phone"
        type="tel"
        label="Phone Number (Optional)"
        placeholder="Enter phone number"
        autoComplete="tel"
        value={values.phone}
        onChange={handleChange}
        error={fieldErrors.phone}
        disabled={loading}
      />

      <AuthInput
        id={`${role}-register-password`}
        name="password"
        type="password"
        label="Password"
        placeholder="Create a password (min 6 characters)"
        autoComplete="new-password"
        value={values.password}
        onChange={handleChange}
        error={fieldErrors.password}
        disabled={loading}
        required
      />

      <AuthInput
        id={`${role}-register-confirm-password`}
        name="confirmPassword"
        type="password"
        label="Confirm Password"
        placeholder="Re-enter your password"
        autoComplete="new-password"
        value={values.confirmPassword}
        onChange={handleChange}
        error={fieldErrors.confirmPassword}
        disabled={loading}
        required
      />

      <div className="pt-1">
        <AuthSubmitButton
          loading={loading}
          loadingLabel={
            isDealer ? "Creating Dealer..." : "Creating Admin Account..."
          }
        >
          {isDealer ? "Register Dealer" : "Register Admin"}
        </AuthSubmitButton>
      </div>
    </form>
  );
};

export default RegisterForm;
