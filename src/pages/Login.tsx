import LoginForm from "../features/authentication/LoginForm";
import AuthLayout from "../ui/AuthLayout";

function Login() {
  return (
    <AuthLayout title="Log in">
      <LoginForm />
    </AuthLayout>
  );
}

export default Login;
