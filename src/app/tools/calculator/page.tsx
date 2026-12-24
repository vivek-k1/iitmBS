import { Calculator } from "@/components/calculator";
import { loadGrading, loadGradingDocs } from "@/lib/content";

export const metadata = { title: "Grade calculator" };

export default function CalculatorPage() {
  return <Calculator file={loadGrading()} docs={loadGradingDocs()} />;
}
