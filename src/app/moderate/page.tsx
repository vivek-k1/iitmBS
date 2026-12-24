import { ModeratePanel } from "@/components/moderate-panel";
import { loadCourses } from "@/lib/content";
import { decodeText } from "@/lib/utils";

export const metadata = { title: "Moderation" };

export default function ModeratePage() {
  const courseNames = Object.fromEntries(loadCourses().map(({ code, title }) => [code, decodeText(title)]));
  return <ModeratePanel courseNames={courseNames} />;
}
