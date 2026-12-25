import { NptelBrowser } from "@/components/nptel-browser";
import { loadNptel } from "@/lib/content";

export const metadata = {
  title: "NPTEL courses for IIT Madras BS credit",
  description: "NPTEL courses the IIT Madras BS degree accepts for credit, from the Student Handbook, with what is open this term and the credit rules.",
};

export default function NptelPage() {
  const data = loadNptel();
  return <NptelBrowser {...data} />;
}
