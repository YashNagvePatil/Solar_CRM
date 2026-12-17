import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import useAuth from "../hooks/useAuth";
import AuthAlert from "./AuthAlert";
import AuthInput from "./AuthInput";
import AuthSubmitButton from "./AuthSubmitButton";
import { validateLoginForm } from "./auth.constants";

const LoginForm = ({ role, redirectTo = "/" }) => {
  const navigate = useNavigate();
  const { login, loading, error: apiError, clearError } = useAuth();

  const [values, setValues] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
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
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <AuthAlert variant="error" message={apiError} />
      <AuthAlert variant="success" message={successMessage} />

      <AuthInput
        id={`${role}-login-email`}
        name="email"
        type="email"
        label="Email Address"
        placeholder="Enter your email"
        autoComplete="email"
        value={values.email}
        onChange={handleChange}
        error={fieldErrors.email}
        disabled={loading}
        required
      />

      <AuthInput
        id={`${role}-login-password`}
        name="password"
        type="password"
        label="Password"
        placeholder="Enter your password"
        autoComplete="current-password"
        value={values.password}
        onChange={handleChange}
        error={fieldErrors.password}
        disabled={loading}
        required
      />

      <div className="pt-1">
        <AuthSubmitButton loading={loading} loadingLabel="Signing in...">
          Login
        </AuthSubmitButton>
      </div>
    </form>
  );
};

export default LoginForm;
