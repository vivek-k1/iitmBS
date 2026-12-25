import { MyDashboard } from "@/components/my-dashboard";
import { loadCourses, loadDates, loadDegree, loadGrading, loadTerm, summaries } from "@/lib/content";
import { termAssessments } from "@/lib/assessments";
import { lectureRecords } from "@/lib/lectures";
import { loadNotes } from "@/lib/notes";

export const metadata = { title: "My dashboard", robots: { index: false } };

export default function DashboardPage() {
  const courses = summaries().map((course) => ({
    code: course.code,
    title: course.title,
    credits: course.credits,
    program: course.program,
    prereq: course.prereq,
    kind: course.kind,
    stem: course.stem,
  }));
  const lectures = loadCourses().map((course) => ({
    code: course.code,
    keys: lectureRecords(course.weeks_data).map((row) => row.key),
  }));
  const dates = loadDates();
  const grading = loadGrading();
  const term = loadTerm();
  return <MyDashboard notes={loadNotes()} rules={loadDegree()} grading={grading} courses={courses} lectures={lectures} dates={dates} assessments={termAssessments(dates, term.term, term.courses, grading)} />;
}
