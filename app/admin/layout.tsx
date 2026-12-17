import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") redirect("/login");

  return (
    <div
      className="min-h-screen flex"
      style={{
        backgroundColor: "var(--main-bg)",
        color: "var(--text-main)",
      }}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <div className="p-6 sm:p-8 flex-1 overflow-auto">{children}</div>
      </div>
    </div>
  );
}