import { CourseCatalog } from "@/components/course-catalog";
import { loadCatalog, summaries } from "@/lib/content";

export const metadata = {
  title: "All IIT Madras BS courses",
  description: "Every IIT Madras BS course by level, Foundation, Diploma and Degree, with lectures, past papers and study resources.",
};

export default function CoursesPage() {
  return <CourseCatalog sections={loadCatalog().sections} summaries={summaries()} />;
}
