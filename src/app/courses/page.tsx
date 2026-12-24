import { CourseCatalog } from "@/components/course-catalog";
import { loadCatalog, summaries } from "@/lib/content";

export const metadata = { title: "Courses" };

export default function CoursesPage() {
  return <CourseCatalog sections={loadCatalog().sections} summaries={summaries()} />;
}
