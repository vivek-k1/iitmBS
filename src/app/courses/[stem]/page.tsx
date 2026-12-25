import { notFound } from "next/navigation";
import { CourseHub } from "@/components/course-hub";
import { ResourceStatusProvider } from "@/components/resource-status";
import { termAssessments } from "@/lib/assessments";
import { courseByStem, loadCourses, loadDates, loadGrading, loadTerm } from "@/lib/content";
import { notesByCode } from "@/lib/notes";
import { StructuredData, courseData, courseSeo } from "@/lib/seo";

export function generateStaticParams() {
  return loadCourses().map((course) => ({ stem: course.stem }));
}

export function generateMetadata({ params }: { params: Promise<{ stem: string }> }) {
  return params.then(({ stem }) => {
    const course = courseByStem(stem);
    return course ? courseSeo(course) : { title: "Course" };
  });
}

export default async function CoursePage({ params }: { params: Promise<{ stem: string }> }) {
  const { stem } = await params;
  const course = courseByStem(stem);
  if (!course) notFound();
  const term = loadTerm();
  const dates = loadDates();
  const exams: Record<string, string> = {};
  (term.term === dates.term ? dates.items : []).forEach((item) => {
    if (item.title === "Quiz 1") exams.quiz1 = item.date;
    if (item.title === "Quiz 2") exams.quiz2 = item.date;
    if (item.title === "End term exam") exams.endterm = item.date;
  });
  const grading = loadGrading();
  const hasGrading = grading.levels.some((level) => level.courses.some((item) => item.code === course.code));
  // A course with a single OPPE gets a slot in one of the windows, so its rows have no number.
  const twoOppes = grading.levels.some((level) => level.courses.some((item) => item.code === course.code && item.inputs.some((input) => input.label === "OPPE 2")));
  const oppes = termAssessments(dates, term.term, term.courses, grading)
    .filter((item) => item.programmingQuiz && item.codes.includes(course.code))
    .map((item) => ({ date: item.date, end: item.end, label: twoOppes ? item.title : "OPPE window" }));
  const gradingDoc = grading.term === term.term ? grading.source.url : "";
  const resourceUrls = [...course.resources, ...(course.extra_tabs || []).flatMap((tab) => tab.links || [])].map((resource) => resource.url);
  return (
    <ResourceStatusProvider urls={resourceUrls}>
      <StructuredData data={courseData(course)} />
      <CourseHub course={course} notes={notesByCode(course.code)} calendar={term.courses[course.code] || null} termName={term.term} examDates={exams} oppes={oppes} examSource={dates.source} hasGrading={hasGrading} gradingDoc={gradingDoc} />
    </ResourceStatusProvider>
  );
}
