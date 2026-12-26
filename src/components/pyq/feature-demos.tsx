import { Check, Play, Sparkles } from "lucide-react";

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
      <path className="demo-draw" pathLength={1} style={{ animationDelay: "200ms" }} d="M104 34h14M104 42h14M150 24h-16l-2 12q16-4 16 8t-18 6" stroke="#3b82f6" strokeWidth="3" />
      <ellipse className="demo-draw" pathLength={1} style={{ animationDelay: "450ms" }} cx="140" cy="38" rx="24" ry="24" stroke="var(--accent)" strokeWidth="2.5" />
      <path className="demo-draw" pathLength={1} style={{ animationDelay: "650ms" }} d="M206 60q-16-4-34-14M181 42l-10 3 5 9" stroke="var(--good)" strokeWidth="2.5" />
    </svg>
  );
}

export function LectureDemo() {
  return (
    <div aria-hidden="true" className="space-y-2 text-xs">
      {[["1.1", "Introduction", 100], ["1.2", "First examples", 100], ["1.3", "A worked problem", 55], ["1.4", "Practice", 0]].map(([n, title, done], i) => (
        <div key={n} className="demo-stagger flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2" style={{ animationDelay: `${i * 110}ms` }}>
          <span className={`grid size-6 shrink-0 place-items-center rounded-full ${done === 100 ? "bg-good text-canvas" : "bg-accent/15 text-accent"}`}>{done === 100 ? <Check className="size-3.5" /> : <Play className="size-3" fill="currentColor" />}</span>
          <span className="min-w-0 flex-1"><span className="block truncate text-ink">{title}</span><span className="mt-1 block h-1 overflow-hidden rounded-full bg-hover"><span className="demo-grow block h-full rounded-full bg-accent" style={{ width: `${done}%`, animationDelay: `${300 + i * 110}ms` }} /></span></span>
          <span className="mono text-muted">{n}</span>
        </div>
      ))}
    </div>
  );
}

export function LeaderboardDemo() {
  const rows: [string, number, number][] = [["Aisha R.", 92, 88], ["Rahul K.", 81, 95], ["You", 74, 79]];
  return (
    <div aria-hidden="true" className="space-y-1.5 text-xs">
      {rows.map(([name, solved, acc], i) => (
        <div key={name} className="demo-stagger flex items-center gap-2 rounded-xl border border-line bg-surface px-2.5 py-1.5" style={{ animationDelay: `${i * 110}ms` }}>
          <span className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] ${i === 0 ? "bg-accent text-on-accent" : "bg-hover text-muted"}`}>{i + 1}</span>
          <span className="min-w-0 flex-1 truncate text-ink">{name}</span>
          <span className="mono shrink-0 text-muted">{solved} solved · {acc}%</span>
        </div>
      ))}
    </div>
  );
}

export function CheatDemo() {
  return (
    <div aria-hidden="true" className="space-y-1.5 text-xs">
      <p className="demo-stagger rounded-lg bg-hover px-2.5 py-1.5 text-ink"><span className="font-medium">Variance</span> <span className="mono text-muted">Var(X) = E[X²] − (E[X])²</span></p>
      <p className="demo-stagger rounded-lg bg-hover px-2.5 py-1.5 text-ink" style={{ animationDelay: "120ms" }}><span className="font-medium">Branch coverage</span> <span className="text-muted">every edge in the CFG, once</span></p>
      <p className="demo-late flex items-center gap-1.5 text-muted"><Sparkles className="size-3.5 text-accent" />Every week, one formula sheet</p>
    </div>
  );
}

export function GradeDemo() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-6 text-xs">
      <svg viewBox="0 0 100 100" className="size-28 shrink-0 -rotate-90" fill="none" strokeWidth="9" strokeLinecap="round">
        <circle cx="50" cy="50" r="42" stroke="var(--line)" /><circle className="demo-draw" pathLength={1} cx="50" cy="50" r="42" stroke="var(--accent)" style={{ ["--to" as string]: 0.2 }} />
      </svg>
      <div className="demo-late"><p className="font-serif text-4xl leading-none text-heading">A</p><p className="mt-2 text-muted">Needs 74 in the</p><p className="text-muted">end term exam</p></div>
    </div>
  );
}
