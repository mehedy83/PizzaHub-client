import { Badge } from "@/components/ui/badge";

const VARIANTS = {
  pending: "warning",
  approved: "success",
  accepted: "success",
  active: "success",
  paid: "success",
  completed: "success",
  rejected: "destructive",
  cancelled: "destructive",
  failed: "destructive",
  inactive: "muted",
  premium: "premium",
  free: "muted",
};

export default function StatusPill({ status }) {
  const key = String(status || "pending").toLowerCase();
  return <Badge variant={VARIANTS[key] || "default"} className="capitalize">{key}</Badge>;
}
