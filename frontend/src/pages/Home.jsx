import { LoaderCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Adventure from "./Adventure";

// Give each learner a fresh view and discard the previous learner's drafts.
// Wait for credential restoration before starting any learning requests.
export default function Home() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-line" role="status"><LoaderCircle className="spin" size={20} />正在恢复学习身份…</div>;
  return <Adventure key={user?.username || "guest"} />;
}
