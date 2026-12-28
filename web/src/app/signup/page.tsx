import { signupAction } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth/AuthForm";

export default function SignupPage() {
  return <AuthForm mode="signup" action={signupAction} />;
}
