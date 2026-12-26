import Link from "next/link";
import { SiteLink } from "@/components/site-link";
import { PageHeading } from "@/components/page-heading";

export const metadata = { title: "Offline", robots: { index: false } };

// Shown by the installed app (public/sw.js) when a page that was never opened is requested offline.
export default function OfflinePage() {
  return (
    <div>
      <PageHeading title="You're offline" description="This page has not been saved on this device yet. Pages you have opened before still work offline. Connect to the internet to open this one." />
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/" className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent">Home</Link>
        <Link href="/courses" className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm hover:bg-hover">Courses</Link>
        <SiteLink href="/tools/my-term" className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm hover:bg-hover">My courses</SiteLink>
        <Link href="/tools/planner" className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm hover:bg-hover">Degree planner</Link>
      </div>
    </div>
  );
}
