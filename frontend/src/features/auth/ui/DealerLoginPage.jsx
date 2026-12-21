import { Link } from "react-router";
import AuthCardLayout from "./AuthCardLayout";
import LoginForm from "./LoginForm";
import { AUTH_ROUTES } from "./auth.constants";

const DealerLoginPage = () => {
  return (
    <AuthCardLayout
      role="dealer"
      mode="login"
      title="Dealer sign in"
      subtitle="Track your solar leads, quotes, and installation status."
      backgroundImage="/images/Solar-Powered Sunset Retreat.png"
      footer={
        <>
          <span>Are you an admin?</span>
          <Link
            to={AUTH_ROUTES.ADMIN_LOGIN}
            className="font-label font-medium text-primary underline underline-offset-4 transition-colors duration-150 ease-out hover:text-primary-container"
          >
            Admin sign in
          </Link>
        </>
      }
    >
      <LoginForm role="dealer" />
    </AuthCardLayout>
  );
};

export default DealerLoginPage;
