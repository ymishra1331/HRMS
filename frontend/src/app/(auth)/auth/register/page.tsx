import { AuthForm } from "@/components/auth/AuthForm";

export default function RegisterPage() {
  return (
    <div className="w-full max-w-md bg-white rounded-xl shadow p-6">
      <h1 className="text-2xl font-semibold mb-2">Create an account</h1>
      <p className="text-sm text-muted-foreground mb-6">Start using HRMS</p>
      <AuthForm mode="register" />
    </div>
  );
}
