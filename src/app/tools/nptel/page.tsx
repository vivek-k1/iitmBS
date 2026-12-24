import { NptelBrowser } from "@/components/nptel-browser";
import { loadNptel } from "@/lib/content";

export const metadata = { title: "NPTEL courses" };

export default function NptelPage() {
  const data = loadNptel();
  return <NptelBrowser {...data} />;
}
