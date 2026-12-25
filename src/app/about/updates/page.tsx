import Link from "next/link";
import { loadUpdates, summaryMap } from "@/lib/content";
import { UpdatesList } from "@/components/updates-list";
import { PageHeading } from "@/components/page-heading";

export const metadata = {
  title: "What is new",
  description: "Site changes and new study resources on IITMBS, the free study companion for the IIT Madras BS degree.",
};

export default function UpdatesPage() {
  const data = loadUpdates();
  const courses = summaryMap();
  const stems: Record<string, string> = {};
  Object.entries(courses).forEach(([code, course]) => { stems[code] = course.stem; });
  const notes = data.notes.map((note) => ({
    date: note.date,
    kind: (note.kind === "res" ? "res" : "site") as "res" | "site",
    title: note.title,
    text: note.text || note.summary || "",
    courses: (note.courses || []).map((code) => code.toUpperCase()),
  }));
  return (
    <div>
      <PageHeading title={data.title} description={<>{data.sub} Missing something? <Link href="/about/contributors" className="text-accent hover:underline">Tell us</Link>.</>} />
      <UpdatesList notes={notes} stems={stems} />
    </div>
  );
}
