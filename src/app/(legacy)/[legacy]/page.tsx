import Link from "next/link";
import { notFound } from "next/navigation";

const destinations: Record<string, string> = {
  calculator: "/tools/calculator",
  contributors: "/about/contributors",
  links: "/about/links",
  "my-term": "/tools/my-term",
  nptel: "/tools/nptel",
  planner: "/tools/planner",
  updates: "/about/updates",
};

export const dynamicParams = false;
export const metadata = { title: "Page moved", robots: { index: false } };

export function generateStaticParams() {
  return Object.keys(destinations).map((legacy) => ({ legacy }));
}

export default async function LegacyPage({ params }: { params: Promise<{ legacy: string }> }) {
  const { legacy } = await params;
  const destination = destinations[legacy];
  if (!Object.hasOwn(destinations, legacy)) notFound();

  const target = JSON.stringify(`${process.env.BASE_PATH || ""}${destination}/`);

  return (
    <div>
      <script dangerouslySetInnerHTML={{ __html: `window.location.replace(${target}+window.location.search+window.location.hash);` }} />
      <h1>This page has moved</h1>
      <Link href={destination} className="mt-3 inline-block text-accent underline">Continue to the new page</Link>
    </div>
  );
}
