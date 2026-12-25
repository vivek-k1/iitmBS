import type { Assessment } from "./assessments";

function day(iso: string, add = 0) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + add);
  return date.toISOString().slice(0, 10).replaceAll("-", "");
}

function escape(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

/** An iCalendar file with one all-day event per exam for the given courses. */
export function examCalendar(assessments: Assessment[], codes: string[], term: string, today: string) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const events = assessments
    .filter((item) => (item.end || item.date) >= today)
    .map((item) => ({ item, mine: item.codes.filter((code) => codes.includes(code)) }))
    .filter(({ mine }) => mine.length > 0)
    .map(({ item, mine }) => {
      const title = item.programmingQuiz ? `${item.title} (check your slot)` : item.title;
      return [
        "BEGIN:VEVENT",
        `UID:${item.date}-${item.title.replace("OPPE", "Programming quiz").toLowerCase().replace(/[^a-z0-9]+/g, "-")}@bs-companion`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${day(item.date)}`,
        `DTEND;VALUE=DATE:${day(item.end || item.date, 1)}`,
        `SUMMARY:${escape(`IITM ${title} · ${mine.join(", ")}`)}`,
        `DESCRIPTION:${escape(`${term} term. Courses: ${mine.join(", ")}. Check the IITM announcements and your hall ticket for times and centres.`)}`,
        "TRANSP:TRANSPARENT",
        "END:VEVENT",
      ].join("\r\n");
    });
  if (!events.length) return "";
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//IITMBS//Exams//EN", "CALSCALE:GREGORIAN", `X-WR-CALNAME:IITM exams ${term}`, ...events, "END:VCALENDAR", ""].join("\r\n");
}

export function downloadCalendar(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
