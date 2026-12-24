import { LandingHome } from "@/components/landing-home";
import { loadCatalog, loadCourses, loadDates, loadGrading, loadLinks, loadTerm, summaries } from "@/lib/content";
import { isPyq } from "@/lib/badges";
import { lectureRecords } from "@/lib/lectures";
import { termAssessments } from "@/lib/assessments";

export default function Page() {
  const lectures = loadCourses().map((course) => {
    const records = lectureRecords(course.weeks_data);
    return {
      code: course.code,
      hasPyqs: course.resources.some(isPyq),
      keys: records.map((row) => row.key),
      watchable: records.flatMap((row, index) => {
        const item = course.weeks_data[row.wi]?.items[row.ii];
        return !course.hide_lectures && (item?.v || item?.dv) ? [index] : [];
      }),
    };
  });
  const dates = loadDates();
  const term = loadTerm();
  const resources = loadLinks().groups.flatMap((group) => group.items.flatMap((item) => {
    const link = item.links?.[0];
    return item.home && link ? [{ ...item.home, href: link.url, auth: link.auth ?? item.auth }] : [];
  })).sort((a, b) => a.order - b.order);
  return (
    <LandingHome
      summaries={summaries()}
      lectures={lectures}
      dates={dates}
      assessments={termAssessments(dates, term.term, term.courses, loadGrading())}
      resources={resources}
      catalog={loadCatalog().sections}
    />
  );
}
