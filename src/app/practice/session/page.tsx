import { Suspense } from "react";
import { PracticeSessionGate } from "@/components/pyq/practice-session-gate";
import { cheatSheets } from "@/lib/notes";

export const metadata = { title: "PYQ session", robots: { index: false } };

export default function PracticeSessionPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-ink-muted">Opening the paper…</p>}>
      <PracticeSessionGate cheats={cheatSheets()} />
    </Suspense>
  );
}
