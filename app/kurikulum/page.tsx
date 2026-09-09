import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";

export default async function KurikulumPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "kurikulum") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-[#1c3d34]">Halo, {session.user.name}!</h1>
        <p className="text-gray-500 mt-2">Dashboard Kurikulum masih dalam pengembangan.</p>
      </div>
    </div>
  );
}