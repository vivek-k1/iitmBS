import { ModeratePanel } from "@/components/moderate-panel";
import { FeedbackModerate } from "@/components/feedback-moderate";
import { loadCourses } from "@/lib/content";
import { decodeText } from "@/lib/utils";

export const metadata = { title: "Moderation", robots: { index: false } };

export default function ModeratePage() {
  const courseNames = Object.fromEntries(loadCourses().map(({ code, title }) => [code, decodeText(title)]));
  return (<>
    <ModeratePanel courseNames={courseNames} />
    <FeedbackModerate />
  </>);
}
