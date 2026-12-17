export const AUTH_ROUTES = {
  ADMIN_LOGIN: "/auth/admin/login",
  ADMIN_REGISTER: "/auth/admin/register",
  DEALER_LOGIN: "/auth/dealer/login",
  DEALER_REGISTER: "/auth/dealer/register",
};

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export const validateLoginForm = ({ email, password }) => {
  const errors = {};

  if (!email || !email.trim()) {
    errors.email = "Email address is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }

  if (!password) {
    errors.password = "Password is required";
  }

  return errors;
};

export const validateRegisterForm = ({
  name,
  email,
  phone,
  password,
  confirmPassword,
}) => {
  const errors = {};

  if (!name || !name.trim()) {
    errors.name = "Full name is required";
  }

  if (!email || !email.trim()) {
    errors.email = "Email address is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }

  if (phone && phone.trim()) {
    const digits = phone.replace(/[\s\-()+]/g, "");
    if (!/^\d{7,15}$/.test(digits)) {
      errors.phone = "Enter a valid phone number (7 to 15 digits)";
    }
  }

  if (!password) {
    errors.password = "Password is required";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your password";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
};
