import { Link } from "react-router";
import AuthCardLayout from "./AuthCardLayout";
import LoginForm from "./LoginForm";
import { AUTH_ROUTES } from "./auth.constants";

const DealerLoginPage = () => {
  return (
    <AuthCardLayout
      role="dealer"
      mode="login"
      title="Dealer Login"
      subtitle="Sign in to track installations, quotes, and solar leads"
      footer={
        <>
          <p>
            Are you an admin?{" "}
            <Link
              to={AUTH_ROUTES.ADMIN_LOGIN}
              className="font-semibold text-[#E35252] transition hover:text-[#EC5F4A] hover:underline"
            >
              Admin Login
            </Link>
          </p>
          <p>
            Registering a dealer account?{" "}
            <Link
              to={AUTH_ROUTES.DEALER_REGISTER}
              className="font-semibold text-slate-900 transition hover:text-[#EC5F4A] hover:underline"
            >
              Dealer Register
            </Link>
          </p>
        </>
      }
    >
      <LoginForm role="dealer" />
    </AuthCardLayout>
  );
};

export default DealerLoginPage;
