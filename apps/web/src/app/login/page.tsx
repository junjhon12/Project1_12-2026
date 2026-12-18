import { AuthForm } from "@/features/auth/AuthForm";

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <AuthForm mode="login" />
    </main>
  );
}