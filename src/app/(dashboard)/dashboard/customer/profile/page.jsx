import ProfileSettings from "@/app/components/ProfileSettings";
import PageHeader from "@/app/components/dashboard/PageHeader";

export const metadata = { title: "Profile Settings" };

export default function DashboardProfilePage() {
  return (
    <div className="max-w-5xl">
      <PageHeader title="Profile Settings" description="Update your personal details." />
      <ProfileSettings />
    </div>
  );
}
