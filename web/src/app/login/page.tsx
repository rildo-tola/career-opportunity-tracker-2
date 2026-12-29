import type { Metadata } from "next";
import { loginAction } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Log in",
};

export default function LoginPage() {
  return <AuthForm mode="login" action={loginAction} />;
}
