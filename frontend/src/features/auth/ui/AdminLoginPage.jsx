import { Link } from "react-router";
import AuthCardLayout from "./AuthCardLayout";
import LoginForm from "./LoginForm";
import { AUTH_ROUTES } from "./auth.constants";

const AdminLoginPage = () => {
  return (
    <AuthCardLayout
      role="admin"
      mode="login"
      title="Welcome back"
      subtitle="Sign in to manage solar leads, teams, and dealers."
      backgroundImage="/images/Solar-Powered Sunset Retreat.png"
      footer={
        <>
          <span>Need a workspace?</span>
          <Link
            to={AUTH_ROUTES.ADMIN_REGISTER}
            className="font-label font-medium text-primary underline underline-offset-4 transition-colors duration-150 ease-out hover:text-primary-container"
          >
            Create account
          </Link>
        </>
      }
    >
      <LoginForm role="admin" />
    </AuthCardLayout>
  );
};

export default AdminLoginPage;
