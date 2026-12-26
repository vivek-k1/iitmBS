"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PracticeSession } from "@/components/pyq/practice-session";
import type { CheatSheets } from "@/lib/notes";

export function PracticeSessionGate({ cheats }: { cheats?: CheatSheets }) {
  const params = useSearchParams();
  const paperId = (params.get("paper") || "").trim();

  if (!paperId) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-ink-muted">No paper selected.</p>
        <Link href="/practice/" className="mt-4 inline-block rounded-full bg-accent px-4 py-2 text-sm text-on-accent">
          Back to PYQ practice
        </Link>
      </div>
    );
  }

  return <PracticeSession key={paperId} paperId={paperId} card={null} fresh={params.get("fresh") === "1"} startAt={params.get("q") || ""} cheats={cheats} />;
}
