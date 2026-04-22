import { useCurrentUser } from "../hooks/useCurrentUser";
import Sidebar from "../../components/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = useCurrentUser();

  if (!user) return <p>Loading...</p>;

  return (
    <div className="flex">
      <Sidebar roleId={user.roleId} />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
