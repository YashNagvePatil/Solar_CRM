import { Link } from "react-router";
import AuthCardLayout from "./AuthCardLayout";
import RegisterForm from "./RegisterForm";
import { AUTH_ROUTES } from "./auth.constants";

const DealerRegisterPage = () => {
  return (
    <AuthCardLayout
      role="dealer"
      mode="register"
      title="Dealer Register"
      subtitle="Onboard a new dealer partner to your Solar CRM organization"
      footer={
        <>
          <p>
            Already have a dealer account?{" "}
            <Link
              to={AUTH_ROUTES.DEALER_LOGIN}
              className="font-semibold text-[#E35252] transition hover:text-[#EC5F4A] hover:underline"
            >
              Dealer Login
            </Link>
          </p>
          <p>
            Need to create an admin account?{" "}
            <Link
              to={AUTH_ROUTES.ADMIN_REGISTER}
              className="font-semibold text-slate-900 transition hover:text-[#EC5F4A] hover:underline"
            >
              Admin Register
            </Link>
          </p>
        </>
      }
    >
      <RegisterForm role="dealer" />
    </AuthCardLayout>
  );
};

export default DealerRegisterPage;
