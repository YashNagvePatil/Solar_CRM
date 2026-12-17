import { Link } from "react-router";
import AuthCardLayout from "./AuthCardLayout";
import RegisterForm from "./RegisterForm";
import { AUTH_ROUTES } from "./auth.constants";

const AdminRegisterPage = () => {
  return (
    <AuthCardLayout
      role="admin"
      mode="register"
      title="Admin Register"
      subtitle="Create an administrator account for your Solar CRM workspace"
      footer={
        <>
          <p>
            Already have an admin account?{" "}
            <Link
              to={AUTH_ROUTES.ADMIN_LOGIN}
              className="font-semibold text-[#E35252] transition hover:text-[#EC5F4A] hover:underline"
            >
              Admin Login
            </Link>
          </p>
          <p>
            Onboarding a partner dealer?{" "}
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
      <RegisterForm role="admin" />
    </AuthCardLayout>
  );
};

export default AdminRegisterPage;
