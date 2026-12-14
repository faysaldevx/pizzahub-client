import ProfileSettings from "@/app/components/ProfileSettings";
import SectionHeading from "@/app/components/SectionHeading";

export const metadata = { title: "Profile Settings" };

export default function ProfilePage() {
  return (
    <section className="page-container py-10 md:py-14">
      <SectionHeading align="left" eyebrow="Account" title="Profile Settings" description="Update your personal details." className="mb-8" />
      <ProfileSettings />
    </section>
  );
}
