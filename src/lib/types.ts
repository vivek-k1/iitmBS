export type Resource = {
  label: string;
  url: string;
  group?: string;
  desc?: string;
  by?: string;
  by_url?: string;
  auth?: string;
  added?: string;
};

export type LinkDirectoryItem = {
  title: string;
  desc?: string;
  links?: { label: string; url: string; auth?: string }[];
  src?: string;
  auth?: string;
  home?: { title: string; tag: string; order: number };
};

export type LectureItem = {
  n: string;
  t: string;
  v: string | null;
  s: string | null;
  dv?: string | null;
  c?: string | null;
  d?: number;
};

export type WeekBlock = { w: string; items: LectureItem[] };

export type ExtraTab = {
  id: string;
  label: string;
  standfirst?: string;
  links_heading?: string;
  links?: Resource[];
  note?: string;
  embed?: { title?: string; url: string; no_heading?: boolean };
  button?: { label: string; url: string };
  sessions?: {
    term: string;
    items: {
      title: string;
      url?: string;
      topics?: { label: string; time?: string; url?: string }[];
    }[];
  }[];
};

export type Tip = { q: string; a: string; t?: number };

export type Course = {
  stem: string;
  code: string;
  kind: string;
  title: string;
  program: string;
  credits: number;
  standfirst: string;
  instructor: string;
  term: string;
  prereq: string;
  resources: Resource[];
  resources_note?: string;
  weeks_data: WeekBlock[];
  pyq?: unknown[];
  syllabus?: {
    description_paragraphs?: string[];
    faculty?: string[];
    faculty_note?: string;
    weeks_text?: { label: string; text: string }[];
    weeks_note?: string;
  };
  syllabus_body_html?: string;
  forum_summary?: { as_of?: string; items: { term: string; text: string }[] };
  tips_note?: string;
  tips?: Tip[];
  extra_tabs?: ExtraTab[];
  hide_lectures?: boolean;
};

export type CourseSummary = {
  stem: string;
  code: string;
  title: string;
  program: string;
  credits: number;
  kind: string;
  standfirst: string;
  prereq: string;
  lectureCount: number;
  watchable: number;
};

export type CatalogGroup = { title: string | null; codes: string[] };
export type CatalogSection = {
  id: string;
  roman: string;
  title: string;
  groups: CatalogGroup[];
};

export type GradeInput = {
  id: string;
  label: string;
  hint?: string;
  max?: number;
  bonus?: boolean;
};

export type GradeCourse = {
  code: string;
  title: string;
  level: string;
  inputs: GradeInput[];
  formula: string;
  bonusFormula?: string;
  elig?: { best: number; of: number; label: string };
  notes?: string[];
  gates?: { label: string; expr: string }[];
  failOnUnmetGate?: boolean;
  weekly?: { n: number; gaa: string; best?: number; labels?: string[] };
};

export type GradingFile = {
  term: string;
  source: { label: string; url: string };
  levels: { title: string; courses: GradeCourse[] }[];
  handbook: { label: string; url: string; section: string };
  pass_mark: number;
  bands: { min: number; grade: string; gp: number }[];
  fail: { grade: string; gp: number };
  statuses: { grade: string; text: string }[];
};

export type DegreeFile = {
  source: string;
  as_of: string;
  note: string;
  pg_cgpa_min: number;
  nptel_max: number;
  nptel_bsc_max: number;
  nptel_bs_max: number;
  apprenticeship_max: number;
  milestones: { id: string; label: string; credits: number }[];
  foundation: string[];
  diploma_programming: string[];
  diploma_ds: {
    mandatory: string[];
    tracks: { id: string; label: string; detail: string; courses: string[] }[];
  };
  degree_core: string[];
  bsc_elective_credits: number;
  project_included_until: string;
  elective_tags: Record<string, string>;
  bs_rules: { hm_credits: number; bp_l4: number; bd_l4: number; source: string };
  checkpoints: {
    since: string;
    source: string;
    foundation: { term: number; courses: number }[];
    diploma: { every: number; courses: number; projects: number; max_terms: number };
  };
  eligibility: {
    min_terms: { bsc: number; bs: number };
    max_terms: number;
    level_max_terms: number;
    courses_per_term: number;
    degree_entry: { diploma_cgpa: number; project_cgpa: number; limit_from: string; limit_terms: number };
    notes: string;
  };
  bs_elective_credits: number;
  extra_courses: { c: string; t: string; cr: number; program: string; q: string }[];
  pg_core: string[];
  pg_elective_credits: number;
  pg_electives: string[];
  mtech: string[];
};

export type FlatLecture = {
  wi: number;
  ii: number;
  n: string;
  t: string;
  key: string;
  slug: string;
  week: string;
};

export type SearchCourse = {
  c: string;
  t: string;
  stem: string;
  i: [string, string, string, string][];
};

export type ScamProvider = { name: string; hosts?: string; platforms?: string[] };

export type ScamSection = { id: string; short: string; title: string; intro?: string } & (
  | { type: "cards"; cards: { title: string; text: string }[] }
  | { type: "steps"; steps: string[]; actions?: { label: string; url: string }[] }
  | { type: "providers"; items: ScamProvider[] }
);
