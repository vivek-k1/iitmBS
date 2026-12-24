/**
 * Common exam dates per term, from the IITM grading documents
 * (Jan and May 2021 from course announcements). Quizzes and end term
 * exams are held on one day for all courses; FN and AN slots share the date.
 */
const EXAM_DATES: Record<string, Partial<Record<string, string>>> = {
  "2021T1": { quiz2: "2021-01-24", quiz3: "2021-02-21", endterm: "2021-03-14" },
  "2021T2": { endterm: "2021-08-08" },
  "2021T3": { quiz1: "2021-10-10", quiz2: "2021-10-31", quiz3: "2021-11-21", endterm: "2021-12-12" },
  "2022T1": { quiz1: "2022-01-30", quiz2: "2022-03-13", endterm: "2022-04-03" },
  "2022T2": { quiz1: "2022-06-05", quiz2: "2022-07-10", endterm: "2022-08-07" },
  "2022T3": { quiz1: "2022-10-16", quiz2: "2022-11-20", endterm: "2022-12-11" },
  "2023T1": { quiz1: "2023-02-26", quiz2: "2023-04-02", endterm: "2023-04-30" },
  "2023T2": { quiz1: "2023-07-16", quiz2: "2023-08-06", endterm: "2023-09-03" },
  "2023T3": { quiz1: "2023-10-29", quiz2: "2023-12-03", endterm: "2023-12-24" },
  "2024T1": { quiz1: "2024-02-25", quiz2: "2024-03-24", endterm: "2024-04-28" },
  "2024T2": { quiz1: "2024-07-07", quiz2: "2024-08-04", endterm: "2024-09-01" },
  "2024T3": { quiz1: "2024-10-27", quiz2: "2024-12-01", endterm: "2024-12-22" },
  "2025T1": { quiz1: "2025-02-23", quiz2: "2025-03-16", endterm: "2025-04-13" },
  "2025T2": { quiz1: "2025-07-13", quiz2: "2025-08-03", endterm: "2025-08-31" },
  "2025T3": { quiz1: "2025-10-26", quiz2: "2025-11-23", endterm: "2025-12-21" },
  "2026T1": { quiz1: "2026-03-15", quiz2: "2026-04-12", endterm: "2026-05-10" },
  "2026T2": { quiz1: "2026-07-19", quiz2: "2026-08-16", endterm: "2026-09-13" },
  "2026T3": { quiz1: "2026-11-15", quiz2: "2026-12-05", endterm: "2027-01-10" },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026T2" + "endterm" → "13 Sep 2026", or "" when the date is not known. */
export function examDate(term: string, examType: string, date?: string | null) {
  const iso = date || EXAM_DATES[term.toUpperCase()]?.[examType] || "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return match ? `${Number(match[3])} ${MONTHS[Number(match[2]) - 1]} ${match[1]}` : "";
}
