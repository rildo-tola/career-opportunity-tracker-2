import { loginAction } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth/AuthForm";

export default function LoginPage() {
  return <AuthForm mode="login" action={loginAction} />;
}
