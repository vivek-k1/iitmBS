"use client";

import { useEffect, useSyncExternalStore } from "react";

export type DrawTool = "pen" | "smart" | "fade" | "eraser" | "line" | "arrow" | "rect" | "ellipse" | "text" | "move";
export type Brush = { tool: DrawTool; color: string; size: number };
export type Point = [number, number];
/** Shapes and pictures keep two points, opposite corners; text keeps its top left corner and `size` is the letter size. */
export type Stroke = {
  id: string;
  tool: Exclude<DrawTool, "smart" | "eraser" | "fade" | "move"> | "image" | "poly";
  color: string;
  size: number;
  points: Point[];
  text?: string;
  /** A pasted picture, made smaller and kept as a data link. */
  src?: string;
  /** On a question: the part it was drawn on (question text or one option) and how wide that part was. */
  part?: string;
  width?: number;
};

type Doc = { strokes: Stroke[]; past: Stroke[][]; future: Stroke[][]; loaded: boolean };
const EMPTY: Doc = { strokes: [], past: [], future: [], loaded: false };
const HISTORY = 100;

const docs = new Map<string, Doc>();
const listeners = new Set<() => void>();
const pending = new Map<string, ReturnType<typeof setTimeout>>();
let active = "";
let blocked = false;

/** One drawing on the question and one rough sheet for each question. */
export const questionKey = (questionId: string) => `q:${questionId}`;
export const sheetKey = (questionId: string) => `s:${questionId}`;

/* Saved in IndexedDB on this device; localStorage is small and holds the attempts. */
let opening: Promise<IDBDatabase> | null = null;
function open() {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("iitmbs-drawings", 1);
    request.onupgradeneeded = () => { request.result.createObjectStore("docs"); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return opening;
}
async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction("docs", mode);
    const request = work(transaction.objectStore("docs"));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = transaction.onabort = () => reject(transaction.error);
  });
}

function emit() { listeners.forEach((listener) => listener()); }
function put(key: string, doc: Doc) { docs.set(key, doc); emit(); }
function fail() { if (!blocked) { blocked = true; emit(); } }

function save(key: string) {
  clearTimeout(pending.get(key));
  pending.delete(key);
  const strokes = docs.get(key)?.strokes || [];
  run("readwrite", (store) => strokes.length ? store.put({ v: 1, strokes }, key) : store.delete(key) as IDBRequest).catch(fail);
}
function saveSoon(key: string) {
  clearTimeout(pending.get(key));
  pending.set(key, setTimeout(() => save(key), 400));
}
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") [...pending.keys()].forEach(save); });
}

function load(key: string) {
  if (docs.has(key)) return;
  docs.set(key, EMPTY);
  run<{ strokes?: Stroke[] } | undefined>("readonly", (store) => store.get(key)).then((saved) => {
    const doc = docs.get(key) || EMPTY;
    // Something may have been drawn while the saved strokes were loading: keep both.
    if (!doc.loaded) put(key, { ...doc, strokes: [...(saved?.strokes || []), ...doc.strokes], loaded: true });
  }).catch(fail);
}

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export function getStrokes(key: string) { return docs.get(key)?.strokes || EMPTY.strokes; }
export function setActiveDrawing(key: string) { active = key; emit(); }

/** `before` is what undo returns to; the eraser passes the strokes from before its whole sweep. */
export function changeDrawing(key: string, strokes: Stroke[], before = getStrokes(key)) {
  const doc = docs.get(key) || EMPTY;
  active = key;
  put(key, { ...doc, strokes, past: [...doc.past.slice(1 - HISTORY), before], future: [] });
  saveSoon(key);
}
/** Shows a change without a step in the history, while the eraser is still moving. */
export function previewDrawing(key: string, strokes: Stroke[]) {
  put(key, { ...(docs.get(key) || EMPTY), strokes });
}
export function undoDrawing(key = active) {
  const doc = docs.get(key);
  if (!doc?.past.length) return;
  put(key, { ...doc, strokes: doc.past[doc.past.length - 1], past: doc.past.slice(0, -1), future: [doc.strokes, ...doc.future] });
  saveSoon(key);
}
export function redoDrawing(key = active) {
  const doc = docs.get(key);
  if (!doc?.future.length) return;
  put(key, { ...doc, strokes: doc.future[0], past: [...doc.past, doc.strokes], future: doc.future.slice(1) });
  saveSoon(key);
}
export function clearDrawing(key = active) {
  if (getStrokes(key).length) changeDrawing(key, []);
}

/** "Start again": removes the drawings and rough sheets of these questions for good. */
export async function deleteDrawings(questionIds: string[]) {
  const keys = questionIds.flatMap((id) => [questionKey(id), sheetKey(id)]);
  keys.forEach((key) => { clearTimeout(pending.get(key)); pending.delete(key); docs.set(key, { ...EMPTY, loaded: true }); });
  emit();
  await Promise.all(keys.map((key) => run("readwrite", (store) => store.delete(key) as IDBRequest))).catch(() => { /* nothing was saved */ });
}

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export function useStrokes(key: string) {
  useEffect(() => load(key), [key]);
  return useSyncExternalStore(subscribe, () => getStrokes(key), () => EMPTY.strokes);
}
/** Undo state for one drawing, or for the one used last. */
export function useDrawingState(key?: string) {
  const state = useSyncExternalStore(subscribe, () => {
    const doc = docs.get(key ?? active);
    return `${doc?.past.length ? 1 : 0}${doc?.future.length ? 1 : 0}${doc?.strokes.length ? 1 : 0}${blocked ? 1 : 0}`;
  }, () => "0000");
  return { canUndo: state[0] === "1", canRedo: state[1] === "1", hasStrokes: state[2] === "1", unsaved: state[3] === "1" };
}
