import { Calculator } from "@/components/calculator";
import { loadGrading, loadGradingDocs } from "@/lib/content";

export const metadata = {
  title: "IITM BS grade calculator",
  description: "Work out your IIT Madras BS course score and grade from assignments, quizzes and the end term exam, and see what you still need.",
};

export default function CalculatorPage() {
  return <Calculator file={loadGrading()} docs={loadGradingDocs()} />;
}
