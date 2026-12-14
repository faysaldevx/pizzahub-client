import Navbar from "@/app/components/Navbar";

// Public pages: navbar on top
export default function MainLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
    </>
  );
}
