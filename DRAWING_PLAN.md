# Drawing tools and rough sheet (Learning mode)

No new package. One small canvas written by us, used in both places, and loaded only when opened.

## What the student gets

**Draw on the question** (Learning mode only)
- Pen in 5 colours, 2 widths
- Eraser (removes the stroke it touches)
- Disappearing ink (fades about 2 seconds after lifting the pen)
- Undo, redo, clear
- With Draw off, options and links work exactly as today

**Rough sheet** (one per question)
- White sheet beside the question on a computer, full screen on a phone
- The same tools, plus line, arrow, rectangle and circle
- Zoom in and out, and move around for more space

**Keys**
| Key | Does |
| --- | --- |
| Ctrl/Cmd + Z | Undo |
| Ctrl/Cmd + Shift + Z, Ctrl + Y | Redo |
| D | Draw on or off |
| R | Rough sheet |
| Esc | Stop drawing, or close the sheet |
| Ctrl + wheel, pinch | Zoom the sheet |
| Space + drag, two fingers | Move the sheet |

While drawing or on the sheet, the current keys (1-9, M, B, arrows, Enter) do nothing, so an answer
cannot change by accident. In a text field, all these keys keep their normal meaning.

## How it is built

New files in `src/components/pyq/`:
- `draw-canvas.tsx`: pen, eraser, fading ink, shapes, undo and redo
- `draw-toolbar.tsx`: the buttons
- `rough-sheet.tsx`: white sheet with zoom and move

New file `src/lib/pyq/drawings.ts`: saves and loads drawings.

Changes in `practice-session.tsx`:
- "Draw" and "Rough sheet" buttons in the header, only in Learning mode
- a transparent canvas over the question and its options in `QuestionBlock`
- the `onKey` handler: skip the current keys while drawing (it ignores Ctrl today, so undo is free)
- new rows in the "Keyboard shortcuts" dialog

**Strokes stay in place.** Each stroke belongs to one part (question text or one option) and is stored
relative to that part's width. Opening a hint moves nothing. If the window gets much narrower and the
text wraps differently, a mark can sit slightly off its word; this is the accepted limit of a simple version.

**Saving.** Drawings are kept in the browser (IndexedDB) for each question, on this device only.
Disappearing ink is never saved. "Start again" also clears the drawings of that paper.

## Order of work
1. Pen, eraser, disappearing ink, undo and redo on the question, with saving
2. Rough sheet with zoom, move and shapes
3. Phone and stylus check, dark theme, then the build and the current tests

After step 1 and 2 Vivek tries it before it is pushed.

## Left out on purpose
Text tool, moving or resizing shapes, highlighter, partial eraser, PNG export, sync between devices.
Each can be added later without changing the saved format.
