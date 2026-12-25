import { Check, Sparkles } from "lucide-react";

/** Small moving pictures of the PYQ features, drawn with CSS only. The landing page and "What's new" share them. */

export type WeekCount = { week: string; title: string; count: number };

export function WeekDemo({ weeks }: { weeks: WeekCount[] }) {
  const most = Math.max(1, ...weeks.map((item) => item.count));
  return (
    <div aria-hidden="true" className="space-y-1.5">
      {weeks.slice(0, 6).map((item, i) => (
        <div key={item.week} className="grid grid-cols-[3.25rem_minmax(0,1fr)_2rem] items-center gap-2 text-xs">
          <span className="mono text-muted">Week {item.week}</span>
          <span className="relative h-6 overflow-hidden rounded-md bg-hover">
            <span className="demo-grow absolute inset-y-0 left-0 rounded-md bg-accent/20" style={{ width: `${Math.max(12, (item.count / most) * 100)}%`, animationDelay: `${i * 90}ms` }} />
            <span className="absolute inset-0 truncate px-2 leading-6 text-ink">{item.title}</span>
          </span>
          <span className="mono text-right tabular-nums text-ink">{item.count}</span>
        </div>
      ))}
    </div>
  );
}

export function SolutionDemo() {
  return (
    <div aria-hidden="true" className="space-y-1.5 text-xs">
      <p className="text-ink">The mean of 4, 8 and 12 is</p>
      <div className="grid grid-cols-2 gap-1.5">
        {["6", "8", "10", "12"].map((option, i) => (
          <span key={option} className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 ${i === 1 ? "demo-right border-[color:var(--good)]" : "border-line bg-surface"}`}>
            <span className="mono text-muted">{"ABCD"[i]}</span><span className="text-ink">{option}</span>{i === 1 && <Check className="ml-auto size-3.5 text-good" />}
          </span>
        ))}
      </div>
      <p className="demo-late rounded-lg bg-hover px-2 py-1.5 text-muted"><span className="font-medium text-ink">Solution</span> (4 + 8 + 12) ÷ 3 = 8</p>
    </div>
  );
}

export function ModeDemo() {
  return (
    <div aria-hidden="true" className="flex flex-wrap items-center gap-2 text-xs">
      <span className="relative flex rounded-full border border-line bg-canvas p-0.5">
        <span className="demo-slide absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-accent" />
        <span className="demo-first relative w-20 py-1.5 text-center">Learning</span><span className="demo-second relative w-20 py-1.5 text-center">Exam</span>
      </span>
      <span className="mono demo-late text-sm text-ink">59:42</span>
    </div>
  );
}

export function AskDemo() {
  return (
    <div aria-hidden="true" className="space-y-1.5 text-xs">
      <p className="ml-auto w-fit rounded-xl bg-accent/10 px-2.5 py-1.5 text-ink">Mera answer galat kyun hai?</p>
      <p className="demo-late flex w-fit gap-1.5 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-muted"><Sparkles className="mt-0.5 size-3.5 shrink-0 text-accent" />You added all three, but did not divide by 3.</p>
    </div>
  );
}

export function DrawDemo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 74" className="h-[4.6rem] w-full max-w-[14rem]" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path className="demo-draw" pathLength={1} d="M10 30q10-14 18-4t-16 24h20M46 38h14M53 31v14M76 24q12-6 12 4t-8 8q12 0 10 9t-16 5" stroke="#3b82f6" strokeWidth="3" />
      <path className="demo-draw" pathLength={1} style={{ animationDelay: "700ms" }} d="M104 34h14M104 42h14M150 24h-16l-2 12q16-4 16 8t-18 6" stroke="#3b82f6" strokeWidth="3" />
      <ellipse className="demo-draw" pathLength={1} style={{ animationDelay: "1300ms" }} cx="140" cy="38" rx="24" ry="24" stroke="var(--accent)" strokeWidth="2.5" />
      <path className="demo-draw" pathLength={1} style={{ animationDelay: "1700ms" }} d="M206 60q-16-4-34-14M181 42l-10 3 5 9" stroke="var(--good)" strokeWidth="2.5" />
    </svg>
  );
}
