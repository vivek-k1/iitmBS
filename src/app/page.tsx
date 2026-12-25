import type { Metadata } from "next";
import { LandingHome } from "@/components/landing-home";
import { loadCourses, loadDates, loadLinks, summaries } from "@/lib/content";
import { lectureRecords } from "@/lib/lectures";
import { decodeText } from "@/lib/utils";
import { StructuredData, homeData, paperTotal, pyqFacts } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "IITMBS: PYQs, courses and tools for the IIT Madras BS degree" },
  description: `Free, student-run study companion for the IIT Madras BS degree: ${paperTotal()} past papers to practise with answers, course lectures and resources, a grade calculator and a degree planner.`,
};

export default function Page() {
  const lectures = loadCourses().reduce((sum, course) => sum + lectureRecords(course.weeks_data).length, 0);
  const dates = loadDates();
  const resources = loadLinks().groups.flatMap((group) => group.items.flatMap((item) => {
    const link = item.links?.[0];
    return item.home && link ? [{ ...item.home, href: link.url, auth: link.auth ?? item.auth }] : [];
  })).sort((a, b) => a.order - b.order);
  return (<>
    <StructuredData data={homeData()} />
    <LandingHome
      summaries={summaries()}
      dates={dates}
      resources={resources}
      pyq={pyqFacts(Object.fromEntries(loadCourses().map((course) => [course.code, decodeText(course.title)])), lectures)}
    />
  </>);
}
