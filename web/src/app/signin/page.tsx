import { AuthForm } from "@/components/AuthForm";

export const metadata = { title: "Sign In — Dwell" };

export default function SignInPage() {
  return (
    <div className="py-8">
      <AuthForm mode="signin" />
    </div>
  );
}
