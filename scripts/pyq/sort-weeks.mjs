/**
 * Sorts past questions into syllabus weeks: data/pyq/weeks/{CODE}.json, the "Week wise" tab.
 *   node scripts/pyq/sort-weeks.mjs --batch --max-usd 1.5            every question that has no week yet
 *   node scripts/pyq/sort-weeks.mjs --batch --max-usd 0.05 --pilot 300   compares with questions already sorted, saves nothing
 * Questions go out 20 at a time and are asked twice in different groups. Two equal answers count; otherwise a third
 * one decides, and a question without a majority stays unsorted. Weeks already in the files are never changed.
 */
import fs from "fs";
import path from "path";
import { arg, askTool, imageBlock, loadPaper, readJson, runJobs, spentNow } from "./claude.mjs";

const WEEKS = path.join("data", "pyq", "weeks"), GROUP = 20, PILOT = Number(arg("pilot", 0));

/** Written from the syllabus for courses that had no week file. Practice and revision weeks are left out: no question belongs to them. */
const TITLES = {
  CS1001: { 1: "Datasets, variables, iteration and flowcharts", 2: "Conditions, aggregation and pseudocode", 3: "Tables, multi-step analysis and procedures", 4: "Nested iterations and binning", 5: "Lists", 6: "Sorting and list applications", 7: "Dictionaries", 8: "Lists with dictionaries, side effects", 9: "Graphs", 10: "Graph matrices and paths", 11: "Recursion and depth first search" },
  CS1002: { 1: "Variables, data types and operators", 2: "Strings, conditions and imports", 3: "Loops and formatted output", 4: "Lists, sets, tuples and functions", 5: "Dictionaries, scope and iterators", 8: "File handling", 9: "Recursion and binary search", 10: "Exceptions, classes and inheritance", 11: "NumPy, Pandas and Matplotlib" },
  CS2005: { 1: "Java basics, memory and OOP ideas", 2: "Data types, control flow, classes and objects", 3: "Inheritance, polymorphism and modifiers", 4: "Abstract classes, interfaces, callbacks and iterators", 5: "Polymorphism and generics", 6: "Collections and maps", 7: "Exceptions, assertions, packages and logging", 8: "Cloning, type inference and lambdas", 9: "Optional, streams, input/output and serialization", 10: "Threads, race conditions and synchronisation", 11: "Java threads, monitors and thread-safe collections", 12: "Swing and event-driven programming" },
  HS1001: { 1: "Vowels, consonants and speech sounds", 2: "Parts of speech and articles", 3: "Vocabulary, phrasal verbs and idioms", 4: "Spoken English and presentations", 5: "Tenses and subject-verb agreement", 6: "Reading skills and comprehension", 7: "Listening skills", 8: "Aspiration, syllables, stress and plurals", 9: "Speaking skills and group discussion", 10: "Common errors and describing visuals", 11: "Notes, business writing and essays", 12: "Professional writing and editing" },
  HS1002: { 1: "Figures of speech, discourse markers and intonation", 2: "Adverbs, tenses, passive and adjectives", 3: "Sentences, clauses and complements", 4: "Argument and reflective writing", 5: "Modal verbs and mood", 6: "Questions, question tags, if and that clauses", 7: "Reporting, numbers, interviews and discussions", 8: "SOP, précis, lab reports and punctuation", 9: "Communication skills and effective writing", 10: "Participles, reported speech, conditionals and quantifiers", 11: "Vocabulary and connecting ideas", 12: "Pragmatics and professional writing" },
  MA1001: { 1: "Number systems, sets, relations and functions", 2: "Coordinate system and straight lines", 3: "Quadratic functions and equations", 4: "Polynomials and their graphs", 5: "Exponential, composite and inverse functions", 6: "Logarithmic functions", 7: "Sequences, limits and continuity", 8: "Derivatives, tangents, maxima and minima", 9: "Integrals and area", 10: "Graphs, BFS, DFS and DAGs", 11: "Longest and shortest paths, spanning trees" },
  MA1002: { 1: "Types of data and scales of measurement", 2: "Categorical data and graphs", 3: "Numerical data: centre and spread", 4: "Association between variables", 5: "Counting and factorials", 6: "Permutations and combinations", 7: "Probability basics", 8: "Conditional probability and Bayes' theorem", 9: "Random variables, PMF and CDF", 10: "Expectation and variance", 11: "Binomial, Poisson and other discrete distributions", 12: "Uniform, exponential and normal distributions" },
  MA1003: { 1: "Vectors, matrices, linear systems and determinants", 2: "Cramer's rule, row reduction and Gaussian elimination", 3: "Vector spaces, dependence and independence", 4: "Basis, dimension and rank", 5: "Rank, nullity and linear transformations", 6: "Matrix of a transformation, image and kernel", 7: "Similar matrices, affine spaces, inner products", 8: "Orthogonality, projections and Gram-Schmidt", 9: "Partial and directional derivatives, limits and continuity", 10: "Steepest ascent, tangent planes and critical points", 11: "Hessian matrix and local extrema" },
  MA1004: { 1: "Joint, marginal and conditional PMFs", 2: "Independence and functions of random variables", 3: "Expectation, variance, covariance and bounds", 4: "Continuous random variables, CDF and PDF", 5: "Functions and expectation of continuous variables", 6: "Joint densities and conditional densities", 7: "IID samples and descriptive statistics", 8: "Moment generating functions and central limit theorem", 9: "Estimation, bias, risk, moments and likelihood", 10: "Bayesian estimation", 11: "Hypothesis testing, z-test and p-value", 12: "t, chi-squared, two-sample and F tests" },
};

const strip = (html) => String(html || "").replace(/<br\s*\/?>|<\/(p|div|li|tr|pre)>/g, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const blocks = (list) => (list || []).map((block) => block.kind === "figure" ? "" : block.runs.map((run) => typeof run === "string" ? run : " _ ").join("")).join(" ").replace(/\s+/g, " ").trim();
const pictures = (question) => [...(question.stemContent || []).flatMap((block) => block.kind === "figure" ? [block.src] : block.runs.filter((run) => typeof run !== "string").map((run) => run.src)), ...(question.stemFigures || [])];

function describe(paper, question) {
  const passage = paper.passages.find((item) => item.id === question.parentId);
  const stem = question.stemContent ? blocks(question.stemContent) : strip(question.stemHtml);
  const options = question.options.map((option) => option.content ? blocks(option.content) : strip(option.html)).filter(Boolean).join(" | ");
  const solution = question.solution.steps.map((step) => strip(step.html)).filter((text) => !/^Note:/i.test(text)).join(" ");
  const text = [passage && `Passage: ${strip(passage.html || passage.stemHtml).slice(0, 260)}`, stem.slice(0, 600), options && `Options: ${options.slice(0, 220)}`, solution && `Solution: ${solution.slice(0, 260)}`].filter(Boolean).join("\n");
  // A picture costs far more than words, so it goes along only when the words say almost nothing.
  return { text, picture: text.replace(/[^a-z]/gi, "").length < 60 ? pictures(question)[0] : undefined };
}

/** "I have written answers on the answer sheets" and the like stand for written papers; there is nothing to practise. */
const placeholder = (question) => /written (the )?answers? (on|in) the answer ?-?sheet/i.test(question.options.map((option) => strip(option.html)).join(" "));

const EXAM = { quiz1: "Quiz 1", quiz2: "Quiz 2", endterm: "End term" };
const TOOL = { name: "assign_weeks", description: "Give the week of every question.", input_schema: { type: "object", properties: { weeks: { type: "array", items: { type: "object", properties: { n: { type: "integer", description: "number of the question" }, week: { type: "integer", description: "week from the list, or 0 when the question fits none or cannot be read" } }, required: ["n", "week"] } } }, required: ["weeks"] } };

/** The same order every time, so a run that was cut short finds its paid answers again. */
function shuffled(list, seed) {
  const key = (item) => { let h = seed * 2654435761; for (const c of item.question.questionId) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  return [...list].sort((a, b) => key(a) - key(b) || a.question.questionId.localeCompare(b.question.questionId));
}

const catalog = readJson(path.join("data", "pyq", "catalog.json"), { papers: [] }).papers.filter((paper) => paper.parseStatus === "ok");
const courses = [];
for (const code of [...new Set(catalog.map((paper) => paper.code))].sort()) {
  if (arg("course", code) !== code) continue;
  const file = path.join(WEEKS, `${code}.json`), saved = readJson(file, null), titles = saved?.titles || TITLES[code];
  if (!titles || (PILOT && !saved)) { if (!PILOT) console.log(`${code}: no week titles, skipped`); continue; }
  const current = new Map(Object.entries(saved?.weeks || {}).flatMap(([week, ids]) => ids.map((id) => [id, Number(week)])));
  const items = [];
  for (const card of catalog.filter((paper) => paper.code === code)) {
    const paper = await loadPaper(card.id).catch(() => null);
    for (const question of paper?.questions || []) if (!question.skipFromScore && !placeholder(question) && current.has(question.questionId) === !!PILOT) items.push({ question, paper, known: current.get(question.questionId), votes: [] });
  }
  const syllabus = readJson(path.join("data", "courses", `${code.toLowerCase()}.json`), {}).syllabus?.weeks_text || [];
  const list = Object.keys(titles).sort((a, b) => a - b).map((week) => { const more = syllabus.find((row) => row.label === `Week ${week}`); return `${week}: ${titles[week]}${more ? ` (${strip(more.text).slice(0, 160)})` : ""}`; }).join("\n");
  courses.push({ code, file, saved, titles, list, items: PILOT ? shuffled(items, 9).slice(0, Math.max(4, Math.round(PILOT / 51))) : items, name: catalog.find((paper) => paper.code === code).subject });
}
console.log(`${courses.reduce((sum, course) => sum + course.items.length, 0)} questions in ${courses.filter((course) => course.items.length).length} courses`);

async function round(seed, pick) {
  const jobs = [];
  for (const course of courses) {
    const list = shuffled(course.items.filter(pick), seed);
    for (let i = 0; i < list.length; i += GROUP) jobs.push({ course, items: list.slice(i, i + GROUP), question: { questionId: `${course.code} group ${i / GROUP + 1}` } });
  }
  if (!jobs.length) return "";
  const { failed, stop } = await runJobs(jobs, 8, async ({ course, items }) => {
    const content = [];
    for (const [i, { question, paper }] of items.entries()) {
      const { text, picture } = describe(paper, question);
      content.push({ type: "text", text: `#${i + 1} (${EXAM[paper.examType] || paper.examType})\n${text || "(picture)"}` });
      if (picture) try { content.push(await imageBlock(picture)); } catch { /* The words have to do. */ }
    }
    const answer = await askTool({
      tool: TOOL, content, maxTokens: 2000,
      system: `You sort past exam questions of the course "${course.name}" (IIT Madras BS) into the week whose topic is needed to answer them.\nWeeks:\n${course.list}\nQuiz 1 normally covers weeks 1 to 4, Quiz 2 weeks 1 to 8 and mostly 5 to 8, End term all weeks. If a question needs several weeks, choose the latest one it needs. Use 0 rather than a weak match. "_" stands for a formula that could not be shown. Answer for every question with assign_weeks.`,
    });
    for (const { n, week } of answer.weeks || []) if (items[n - 1]) items[n - 1].votes.push(course.titles[week] ? week : 0);
  });
  console.log(`round ${seed}: ${jobs.length} requests, ${failed} failed, $${spentNow().toFixed(3)} spent${stop ? `, stopped: ${stop}` : ""}`);
  return stop;
}
const winner = ({ votes }) => votes.find((week, i) => votes.indexOf(week) !== i);

let stop = await round(1, () => true);
if (!stop) stop = await round(2, () => true);
if (!stop) await round(3, (item) => winner(item) === undefined);

if (PILOT) {
  const all = courses.flatMap((course) => course.items), sure = all.filter((item) => winner(item) > 0), same = (list, gap) => list.filter((item) => Math.abs(winner(item) - item.known) <= gap).length;
  console.log(`${all.length} asked, ${sure.length} with a majority; same week as before ${same(sure, 0)}, within one week ${same(sure, 1)}; first two answers equal ${all.filter(({ votes }) => votes[0] === votes[1]).length}`);
  for (const course of courses) for (const item of course.items) if (winner(item) > 0 && Math.abs(winner(item) - item.known) > 1) console.log(`${item.question.questionId} was ${item.known} (${course.titles[item.known]}) now ${winner(item)} (${course.titles[winner(item)]}): ${describe(item.paper, item.question).text.slice(0, 130).replace(/\n/g, " ")}`);
} else {
  let added = 0, open = 0;
  for (const { code, file, saved, titles, items } of courses) {
    const weeks = Object.fromEntries(Object.entries(saved?.weeks || {}).map(([week, ids]) => [week, [...ids]]));
    let here = 0;
    for (const item of items) { const week = winner(item); if (week > 0) { (weeks[week] ??= []).push(item.question.questionId); here += 1; } else open += 1; }
    if (!here) continue;
    added += here;
    fs.writeFileSync(file, JSON.stringify({ titles, weeks }));
    console.log(`${code}: +${here} of ${items.length}`);
  }
  console.log(`${added} questions sorted, ${open} left without a week, $${spentNow().toFixed(2)} spent`);
}
