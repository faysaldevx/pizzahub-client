import { Suspense } from "react";
import Navbar, { NavbarFallback } from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

// Public pages: navbar on top, footer at the bottom
export default function MainLayout({ children }) {
  return (
    <>
      {/* Navbar reads the current URL, so it renders inside Suspense (Next.js 16 cache components) */}
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
