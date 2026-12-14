import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

// Public pages: navbar on top, footer at the bottom
export default function MainLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
