// Password rule shared by the Sign Up form (browser) and the Better Auth hook (server)
export const PASSWORD_RULES = [
  { label: "At least 6 characters", test: (p) => p.length >= 6 },
  { label: "One uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { label: "One lowercase letter", test: (p) => /[a-z]/.test(p) },
];

export const validatePassword = (password = "") => {
  if (password.length < 6) return "Password must be at least 6 characters";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter";
  return null;
};

export const isValidEmail = (email = "") => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Only allow redirects to our own pages (prevents open-redirect tricks)
export const safeCallbackUrl = (url) => (url && url.startsWith("/") && !url.startsWith("//") ? url : null);
