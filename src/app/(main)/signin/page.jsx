import { Suspense } from "react";
import AuthShell from "@/app/components/AuthShell";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import SignInForm from "./SignInForm";

export const metadata = { title: "Sign In" };

export default function SignInPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to order pizza, manage your menu or run the platform."
      image="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&q=80&auto=format&fit=crop"
      quote="“There’s no better feeling in the world than a warm pizza box on your lap.”"
    >
      {/* SignInForm reads ?callbackUrl, so it must be inside Suspense */}
      <Suspense fallback={<LoadingSpinner />}>
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}
