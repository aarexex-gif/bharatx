import Timeline from "@/components/Timeline";
import ProfileSync from "@/components/ProfileSync";
import EditProfile from "@/components/EditProfile";
export const metadata = { title: "Profile · BharatX" };
export default function Profile() {
  return (
    <main className="wrap profile-page">
      <EditProfile />
      <ProfileSync />
      <div className="profile-timeline"><Timeline /></div>
    </main>
  );
}
