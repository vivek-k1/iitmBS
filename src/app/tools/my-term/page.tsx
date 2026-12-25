import { MyTerm } from "@/components/my-term";
import { loadCatalog, loadCourses, loadDates, loadGrading, loadTerm, summaries } from "@/lib/content";
import { lectureRecords } from "@/lib/lectures";
import { termAssessments } from "@/lib/assessments";

export const metadata = { title: "My courses", robots: { index: false } };

export default function MyTermPage() {
  const dates = loadDates();
  const term = loadTerm();
  const grading = loadGrading();
  const lectureKeys: Record<string, string[]> = {};
  loadCourses().forEach((course) => {
    lectureKeys[course.code] = lectureRecords(course.weeks_data).map((row) => row.key);
  });
  return (
    <MyTerm
      summaries={summaries()}
      grading={grading}
      dates={dates}
      assessments={termAssessments(dates, term.term, term.courses, grading)}
      termCourses={term.courses}
      lectureKeys={lectureKeys}
      catalog={loadCatalog().sections.map((section) => ({ id: section.id, codes: section.groups.flatMap((group) => group.codes) }))}
    />
  );
}
