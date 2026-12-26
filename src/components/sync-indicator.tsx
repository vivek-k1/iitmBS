"use client";

import { useSyncExternalStore } from "react";
import type { SyncStatus } from "@/lib/account-sync";

const labels = {
  local: "Saved on this device",
  pending: "Waiting to sync",
  synced: "Synced",
  memory: "Browser storage unavailable",
  review: "Review grade conflicts",
};

function subscribeToConnection(notify: () => void) {
  window.addEventListener("online", notify);
  window.addEventListener("offline", notify);
  return () => {
    window.removeEventListener("online", notify);
    window.removeEventListener("offline", notify);
  };
}

export function SyncIndicator({ status, label }: { status: SyncStatus; label: string }) {
  const online = useSyncExternalStore(subscribeToConnection, () => navigator.onLine, () => true);
  const offline = !online && (status === "synced" || status === "pending");
  return <span role="status" aria-label={label} className={`text-xs ${status === "synced" && !offline ? "text-good" : "text-muted"}`}>{offline ? "Offline" : labels[status]}</span>;
}
