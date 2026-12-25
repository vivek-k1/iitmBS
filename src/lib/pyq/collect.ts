import { pyqAsset, pyqCatalogUrl } from "./assets";
import { loadWeeks } from "./weeks";
import { BOOKMARKS_KEY, examLabel as examName, slotLabel, type CatalogPaper, type PyqPaper, type PyqQuestion } from "./types";

/** Wrong answers from submitted attempts, kept until the question is answered correctly. */
export const MISTAKES_KEY = "companion-pyq-mistakes";
/** When bookmarks or mistakes last changed on this device; the newer list wins when devices merge. */
export const LISTS_KEY = "companion-pyq-lists-at";

export function touchLists() {
  try { localStorage.setItem(LISTS_KEY, String(Date.now())); } catch { /* ignore */ }
}

const papers = new Map<string, Promise<PyqPaper | null>>();
let catalog: Promise<CatalogPaper[]> | null = null;

export function loadCatalog() {
  catalog ??= fetch(pyqCatalogUrl(), { cache: "no-cache" })
    .then((res) => {
      if (!res.ok) throw new Error("Could not load the paper catalogue");
      return res.json();
    })
    .then((data: { papers?: CatalogPaper[] }) => (Array.isArray(data.papers) ? data.papers : []))
    .catch(() => {
      catalog = null;
      return [];
    });
  return catalog;
}

/** "Inscript", the name of the on-screen keyboard, was read from the PDFs as the first word of many questions. */
function withoutKeyboardName(paper: PyqPaper): PyqPaper {
  const clean = (html = "") => html.replace(/^(\s*<p>)\s*Inscript\b\s*/, "$1").replace(/^\s*<p>\s*<\/p>\s*/, "");
  return { ...paper, questions: paper.questions.map((question) => ({
    ...question,
    stemHtml: clean(question.stemHtml),
    solution: { ...question.solution, steps: question.solution.steps.map((step) => ({ ...step, html: clean(step.html) })) },
  })) };
}

/** Papers are cached for a day. `fresh` asks the host if the file changed, so new keys and solutions show at once. */
export function loadPaper(id: string, fresh = false) {
  if (fresh || !papers.has(id)) {
    papers.set(id, fetch(pyqAsset(`papers/${id}.json`), fresh ? { cache: "no-cache" } : undefined)
      .then((res) => {
        if (!res.ok) throw new Error("Could not load the paper");
        return res.json() as Promise<PyqPaper>;
      })
      .then(withoutKeyboardName)
      .catch(() => {
        papers.delete(id);
        return null;
      }));
  }
  return papers.get(id)!;
}

/** Every practice-ready paper of a course (optionally one exam type), newest first. `copies` adds papers that repeat another one. */
export async function coursePapers(code: string, exam?: string, copies = false) {
  const list = (await loadCatalog()).filter((p) => p.code === code && p.parseStatus === "ok" && (copies || !p.copyOf) && (!exam || p.examType === exam));
  const loaded = await Promise.all(list.map((p) => loadPaper(p.id)));
  return loaded.filter((p): p is PyqPaper => !!p);
}

/** Source paper of a question: ids look like "<paper id>-q<n>". */
export function sourcePaperId(questionId: string) {
  return questionId.replace(/-q\d+$/, "");
}

function readList(key: string) {
  try { const value = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(value) ? value as string[] : []; }
  catch { return []; }
}

export function readMistakes() { return readList(MISTAKES_KEY); }
export function readBookmarks() { return readList(BOOKMARKS_KEY); }

/** After a submit: add wrong keyed questions, drop the ones now answered correctly. */
export function updateMistakes(wrong: string[], right: string[]) {
  const set = new Set(readMistakes());
  wrong.forEach((id) => set.add(id));
  right.forEach((id) => set.delete(id));
  try { localStorage.setItem(MISTAKES_KEY, JSON.stringify([...set])); } catch { /* storage full or blocked */ }
  if (wrong.length || right.length) touchLists();
}

function shuffled<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function virtualPaper(id: string, base: PyqPaper, examType: string, term: string, picked: PyqQuestion[], all: PyqPaper[]): PyqPaper {
  const parents = new Set(picked.map((q) => q.parentId).filter(Boolean));
  return {
    ...base,
    id,
    examType,
    term,
    slot: "NA",
    date: null,
    totalMarks: picked.reduce((sum, q) => sum + q.marks, 0),
    passages: all.flatMap((p) => p.passages).filter((passage) => parents.has(passage.id)),
    questions: picked,
  };
}

export const MIX_SIZE = 20;

/**
 * Practice ids that are not real papers:
 *   mix-<code>-<exam>   random keyed questions from every past paper of that exam
 *   review-<code>       your wrong answers and bookmarks in that course
 *   week-<code>-<n>     every past question of one week of that course
 * `keep` (question ids of a saved attempt) restores the same set on resume.
 */
export async function loadPractice(id: string, keep: string[] = []): Promise<PyqPaper | null> {
  const mix = /^mix-([a-z0-9]+)-([a-z0-9]+)$/.exec(id);
  const review = /^review-([a-z0-9]+)$/.exec(id);
  const week = /^week-([a-z0-9]+)-(\d+)$/.exec(id);
  if (!mix && !review && !week) return loadPaper(id, true);
  const code = (mix || review || week)![1].toUpperCase();
  const all = await coursePapers(code, mix ? mix[2] : undefined, !!review); // Older mistakes can come from a copy.
  if (!all.length) return null;
  const pool = all.flatMap((p) => p.questions.filter((q) => !q.skipFromScore));
  const byId = new Map(pool.map((q) => [q.questionId, q]));
  let picked = keep.map((qid) => byId.get(qid)).filter((q): q is PyqQuestion => !!q);
  if (week) {
    // The whole week every time, so questions added later also appear in a saved attempt.
    const inWeek = new Set((await loadWeeks(code))?.weeks[week[2]] || []);
    picked = pool.filter((q) => inWeek.has(q.questionId));
  } else if (!picked.length) {
    if (mix) {
      picked = shuffled(pool.filter((q) => q.answer)).slice(0, MIX_SIZE);
    } else {
      const wanted = new Set([...readMistakes(), ...readBookmarks()]);
      picked = pool.filter((q) => wanted.has(q.questionId));
    }
  }
  if (!picked.length) return null;
  const meta = new Map(all.map((p) => [p.id, p]));
  picked = picked.map((q, i) => {
    const from = meta.get(sourcePaperId(q.questionId));
    const slot = from?.slot && from.slot !== "NA" ? ` ${slotLabel(from.slot)}` : "";
    return { ...q, paperQNumber: String(i + 1), origin: { qNumber: q.paperQNumber, label: from ? `${from.term}${slot} ${examName(from.examType)}, question ${q.paperQNumber}` : `question ${q.paperQNumber}` } };
  });
  if (week) return virtualPaper(id, all[0], "weekwise", `Week ${week[2]}`, picked, all);
  return virtualPaper(id, all[0], mix ? mix[2] : "review", mix ? "Mixed practice" : "Your mistakes", picked, all);
}
