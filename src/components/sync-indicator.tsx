import type { SyncStatus } from "@/lib/account-sync";

const labels = {
  local: "Saved on this device",
  pending: "Waiting to sync",
  synced: "Synced",
  memory: "Browser storage unavailable",
  review: "Review grade conflicts",
};

export function SyncIndicator({ status, label }: { status: SyncStatus; label: string }) {
  return <span role="status" aria-label={label} className={`text-xs ${status === "synced" ? "text-good" : "text-muted"}`}>{labels[status]}</span>;
}
