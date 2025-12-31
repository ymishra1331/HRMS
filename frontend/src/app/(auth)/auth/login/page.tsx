import { AuthForm } from "@/components/auth/AuthForm";

export default function LoginPage() {
  return (
    <div className="w-full max-w-md bg-white rounded-xl shadow p-6">
      <h1 className="text-2xl font-semibold mb-2">Welcome back</h1>
      <p className="text-sm text-muted-foreground mb-6">Sign in to continue</p>
      <AuthForm mode="login" />
    </div>
  );
}
