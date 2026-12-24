import { PlannerBoard } from "@/components/planner-board";
import { loadDegree, loadGrading, summaries } from "@/lib/content";

export const metadata = { title: "Degree planner" };

export default function PlannerPage() {
  const courses = summaries().map((course) => ({
    code: course.code,
    stem: course.stem,
    title: course.title,
    credits: course.credits,
    program: course.program,
    prereq: course.prereq,
    kind: course.kind,
  }));
  return <PlannerBoard rules={loadDegree()} grading={loadGrading()} courses={courses} />;
}
