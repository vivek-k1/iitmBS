import { AccountPanel } from "@/components/account-panel";
import { loadCourses, loadDegree, loadGrading } from "@/lib/content";
import { gradeScale } from "@/lib/planner";

export const metadata = { title: "Account", robots: { index: false } };

export default function AccountPage() {
  const degree = loadDegree();
  return <AccountPanel backupRules={{
    codes: [...loadCourses().map((course) => course.code), ...degree.extra_courses.map((course) => course.c)],
    grades: gradeScale(loadGrading()).grades,
    titles: Object.fromEntries([...loadCourses().map((course) => [course.code, course.title]), ...degree.extra_courses.map((course) => [course.c, course.t])]),
    nptelMax: degree.nptel_max,
    apprenticeshipMax: degree.apprenticeship_max,
  }} />;
}
