const MONTHS = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

function examType(token) {
  const value = token.toLowerCase();
  const quiz = value.match(/^q(?:uiz)?(\d+)$/);
  if (quiz) return `quiz${quiz[1]}`;
  if (value === "et" || value === "endterm") return "endterm";
  if (value.startsWith("oppe")) return value;
  return value;
}

/** Both Drive filename grammars. Returns null when the name is not a paper. */
export function parsePaperName(filename) {
  const base = filename.split(/[/\\]/).pop();
  const canon = base.match(/^([a-z]{2,3}\d{4}p?)_(\d{4})t(\d)_(q\d+|et)_(an|fn|na)(?:_set(\d+))?\.pdf$/i);
  if (canon) {
    const [, code, year, term, exam, slot, setNum] = canon;
    return {
      code: code.toUpperCase(),
      year,
      term: `${year}T${term}`,
      examType: examType(exam),
      slot: `${slot.toUpperCase()}${setNum || ""}`,
      date: null,
      subjectHint: null,
      pdfName: base,
    };
  }
  const dated = base.match(/^(\d{4})T(\d)_(.+)_(\d{4})_([A-Za-z]+)_(\d{2})_(Quiz\d+|EndTerm|ET|OPPE\d*)_((?:AN|FN|NA)\d*)\.pdf$/i);
  if (dated) {
    const [, year, term, subject, dateYear, month, day, exam, slot] = dated;
    const mm = MONTHS[month.slice(0, 3).toLowerCase()];
    return {
      code: null,
      year,
      term: `${year}T${term}`,
      examType: examType(exam),
      slot: slot.toUpperCase(),
      date: mm ? `${dateYear}-${mm}-${day.padStart(2, "0")}` : null,
      subjectHint: subject.replace(/_/g, " "),
      pdfName: base,
    };
  }
  return null;
}

export function paperId(meta) {
  const code = (meta.code || "unknown").toLowerCase();
  const term = meta.term.match(/T(\d+)$/i)?.[1] || "0";
  return `${code}-${meta.year}-t${term}-${meta.examType}-${meta.slot.toLowerCase()}`;
}

export function selfCheckNames() {
  const canon = parsePaperName("cs2002_2024T1_Q1_AN.pdf");
  if (canon?.code !== "CS2002" || canon.examType !== "quiz1" || canon.term !== "2024T1" || canon.slot !== "AN") {
    throw new Error(`canonical filename parsed wrong: ${JSON.stringify(canon)}`);
  }
  const dated = parsePaperName("2024T3_Advanced_Algorithms_2024_Oct_27_Quiz1_AN.pdf");
  if (dated?.term !== "2024T3" || dated.examType !== "quiz1" || dated.date !== "2024-10-27" || dated.slot !== "AN" || dated.subjectHint !== "Advanced Algorithms") {
    throw new Error(`dated filename parsed wrong: ${JSON.stringify(dated)}`);
  }
  const suffixed = parsePaperName("2023T2_Advanced_Algorithms_2023_Jul_16_Quiz1_AN2.pdf");
  if (suffixed?.slot !== "AN2" || suffixed.date !== "2023-07-16" || suffixed.examType !== "quiz1") {
    throw new Error(`dated slot filename parsed wrong: ${JSON.stringify(suffixed)}`);
  }
  const quiz3 = parsePaperName("cs2002_2021T3_Q3_NA.pdf");
  if (quiz3?.examType !== "quiz3" || quiz3.slot !== "NA" || paperId({ ...quiz3 }) !== "cs2002-2021-t3-quiz3-na") {
    throw new Error(`quiz3 filename parsed wrong: ${JSON.stringify(quiz3)}`);
  }
}
