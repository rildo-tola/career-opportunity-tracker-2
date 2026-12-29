import type { Metadata } from "next";
import { signupAction } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign up",
};

export default function SignupPage() {
  return <AuthForm mode="signup" action={signupAction} />;
}
