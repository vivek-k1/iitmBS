"use client";

import { useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase";

type Note = { id: string; name: string; body: string };

/** Student feedback drifting across the landing page like a passing cloud. */
export function FeedbackCloud() {
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    let live = true;
    Promise.resolve(browserClient()?.rpc("site_feedback_list")).then((res) => {
      if (live && res && !res.error && Array.isArray(res.data)) setNotes(res.data as Note[]);
    }).catch(() => {});
    return () => { live = false; };
  }, []);

  if (!notes.length) return null;
  const row = [...notes, ...notes];

  return (
    <section aria-label="Student feedback" className="overflow-hidden py-2">
      <h2 className="landing-section-title">What students are saying</h2>
      <div className="feedback-cloud-mask relative mt-4 overflow-hidden">
        <div className="feedback-cloud-track flex w-max gap-3">
          {row.map((note, i) => (
            <div key={note.id + i} className="flex max-w-xs shrink-0 items-start gap-2 rounded-2xl border border-line bg-surface px-4 py-3 shadow-sm">
              <p className="text-sm leading-snug text-ink">
                &ldquo;{note.body}&rdquo;
                <span className="mt-1 block text-xs text-muted">— {note.name}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
      <style jsx>{`
        .feedback-cloud-mask { -webkit-mask-image: linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent); mask-image: linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent); }
        .feedback-cloud-track { animation: feedback-drift 42s linear infinite; }
        .feedback-cloud-track:hover { animation-play-state: paused; }
        @keyframes feedback-drift { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .feedback-cloud-track { animation: none; } }
      `}</style>
    </section>
  );
}
