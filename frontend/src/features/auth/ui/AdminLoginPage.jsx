import { Link } from "react-router";
import AuthCardLayout from "./AuthCardLayout";
import LoginForm from "./LoginForm";
import { AUTH_ROUTES } from "./auth.constants";

const AdminLoginPage = () => {
  return (
    <AuthCardLayout
      role="admin"
      mode="login"
      title="Admin Login"
      subtitle="Sign in to manage solar leads, teams, and dealers"
      footer={
        <>
          <p>
            Are you a dealer?{" "}
            <Link
              to={AUTH_ROUTES.DEALER_LOGIN}
              className="font-semibold text-[#E35252] transition hover:text-[#EC5F4A] hover:underline"
            >
              Dealer Login
            </Link>
          </p>
          <p>
            Need an admin account?{" "}
            <Link
              to={AUTH_ROUTES.ADMIN_REGISTER}
              className="font-semibold text-slate-900 transition hover:text-[#EC5F4A] hover:underline"
            >
              Register Admin
            </Link>
          </p>
        </>
      }
    >
      <LoginForm role="admin" />
    </AuthCardLayout>
  );
};

export default AdminLoginPage;
