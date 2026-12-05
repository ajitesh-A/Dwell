import { AuthForm } from "@/components/AuthForm";

export const metadata = { title: "Create An Account — Dwell" };

export default function SignUpPage() {
  return (
    <div className="py-8">
      <AuthForm mode="signup" />
    </div>
  );
}
