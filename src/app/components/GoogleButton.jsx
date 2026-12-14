"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { Loader2 } from "lucide-react";
import { signIn } from "@/app/lib/auth-client";
import { Button } from "@/components/ui/button";

// "Continue with Google". additionalData carries the role picked on the Sign Up page.
export default function GoogleButton({ callbackURL = "/dashboard", additionalData, label = "Continue with Google" }) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL,
      errorCallbackURL: "/signin",
      ...(additionalData ? { additionalData } : {}),
    });
    if (error) {
      toast.error(error.message || "Google sign in failed");
      setLoading(false);
    }
    // On success the browser is redirected to Google, so we keep the spinner
  };

  return (
    <Button type="button" variant="outline" className="w-full" onClick={handleClick} disabled={loading}>
      {loading ? <Loader2 className="animate-spin" /> : <FcGoogle className="size-5" />}
      {label}
    </Button>
  );
}
