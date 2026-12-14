import AuthShell from "@/app/components/AuthShell";
import SignUpForm from "./SignUpForm";

export const metadata = { title: "Sign Up" };

export default function SignUpPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Order your favourite pizza or start selling your own — it only takes a minute."
      image="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&q=80&auto=format&fit=crop"
      quote="“Life happens, pizza helps.” Start your PizzaHub journey today."
    >
      <SignUpForm />
    </AuthShell>
  );
}
