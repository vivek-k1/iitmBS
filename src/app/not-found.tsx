import Link from "next/link";
import { PageHeading } from "@/components/page-heading";

export default function NotFound() {
  return (
    <div>
      <PageHeading title="Page not found" description="That address is not on IITMBS. It may have moved." />
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/" className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent">Home</Link>
        <Link href="/courses" className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm hover:bg-hover">Courses</Link>
        <Link href="/about/links" className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm hover:bg-hover">Important links</Link>
      </div>
    </div>
  );
}
