"use client";

import { ThemeProvider } from "next-themes";
import { Toaster } from "react-hot-toast";

// App-wide client providers: dark/light theme + toast notifications
export default function Providers({ children }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3500,
          style: {
            background: "var(--card)",
            color: "var(--card-foreground)",
            border: "1px solid var(--border)",
            borderRadius: "999px",
            fontSize: "14px",
          },
          success: { iconTheme: { primary: "#2f855a", secondary: "#fff" } },
          error: { iconTheme: { primary: "#c8102e", secondary: "#fff" } },
        }}
      />
    </ThemeProvider>
  );
}
