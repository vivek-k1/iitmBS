# IITMBS upgrade plan

Status, 25 Dec 2026: problems 1, 3 to 9, 11 and 13 are done. The landing page then changed further: a heading for the whole
site, one feature shown at a time, scroll transitions, site numbers and a Christmas touch. The "unofficial" line was
removed from the landing page at Vivek's request. Problem 2 (week wise data) waits for a yes on the cost: 18,186 questions,
about 7,000 of them mostly pictures. Problems 10 and 12 turned out to be fine already: the keyboard hint is hidden on real
phones, and the whole card is the link on Important links.

Reviewed on 25 Dec 2026 on the live site, signed out, in the Paper theme: 10 pages plus one paper (CS3002 End term),
at phone (390px) and laptop (1366px) size. Not checked: signed-in pages, a real phone, a slow network,
and the dark theme beyond the footer.

Size: S = up to an hour of work, M = a few hours, L = more than a day for a person.

## What is already good
No sideways scrolling, no page errors, every control has a name, pages open fast after the first visit,
and the question screen is clear. The problem is mostly that students cannot find the good parts.

## Problems, most important first

| # | Where | What is wrong | Who it hurts | Fix | Size |
|---|---|---|---|---|---|
| 1 | Landing | The first screen sells "courses, lectures and term". Past papers appear only as the last of four small "Study tools" cards, about 2.5 phone screens down. Week wise, Ask AI, Draw, rough sheet and solutions are never mentioned. | Every new visitor | New first screen and feature section (Step 2) | M |
| 2 | Week wise data | 9 courses have no week wise questions: CS1001, CS1002, HS1001, HS1002, MA1001, MA1002, MA1003, MA1004 (all of Foundation) and CS2005. In the other courses, 406 newer papers (7,535 questions) are not sorted yet. | Foundation students, who are often the newest | Sort about 18,000 questions. Paid: needs a yes first | M |
| 3 | PYQ page | Three dropdowns must be set before a single paper shows. | Everyone, every visit | Search box and course buttons; the course page opens with its papers visible | M |
| 4 | PYQ page | Week wise is the last item inside the "Exam" dropdown. Nobody will look for it there. | Everyone | Tabs: Papers, Week wise, My mistakes, Search | S |
| 5 | Question, phone | "Show answer", "Hint" and "Ask AI" sit under the fixed bottom bar, so they are off screen on a normal question. Draw is an icon with no label. | Phone users | Tool row above the bottom bar: Hint, Answer, Ask AI, Draw, Rough | M |
| 6 | Christmas scene | On short pages (PYQ page, dashboard) the thrown snow flies over the dropdowns and text. It also shows under the question screen. | Anyone working | No scene inside a paper; on the PYQ page only the characters, no thrown snow | S |
| 7 | Paper cards | A card shows only term, date and session, with a large empty gap. A phone shows four papers per screen. Questions, marks and solutions are in our data but not shown. | Everyone choosing a paper | One compact row per paper: term, session, questions, marks, "solutions", my score | S |
| 8 | Landing | "Useful resources" sends students away to QuizPractice for "Past papers in exam mode", which we have ourselves. | Us | Point it to our own PYQ page, keep the other under Important links | S |
| 9 | Result page | After a paper there is a score and a list. It does not say what to study or do next. | Learners | Weak weeks, "Retry wrong ones", one next step | M |
| 10 | Landing, phone | "Press / to search, arrows to move" shows on phones, where there is no keyboard. The upcoming exam card comes after a long paragraph. | Phone users | Hide on touch; shorten the text | S |
| 11 | Dashboard, signed out | Only a sign-in button, though progress in this browser is known. | Signed-out students | Show this browser's recent papers, then offer sign-in | S |
| 12 | Important links | 62 of 69 links are less than 32px high and 47 texts are smaller than 12px; 9 screens long on a phone. | Phone users | Make the whole card the link, add search | S |
| 13 | CBT mode, phone | Four actions take two rows in the bottom bar. | Phone users | Keep Previous, Save & next and Mark; move the rest to the menu | S |

Already there, so not to be built again: "Report a problem" on every question (needs sign-in), Review your mistakes,
search inside questions, and the question grid.

## Step 2: Landing page
Order on the page:
1. Promise: "Practise IIT Madras BS past papers, week by week." Counts come from our own data.
   Main button "Practise PYQs", second button "Browse courses", and the search box, which also finds a course's papers.
2. Returning student: "Continue" card and the next exam date come first.
3. Feature section, each card opening the real feature:
   Week wise PYQ (large), Papers with hints and solutions (large), Learning and CBT mode, Ask AI,
   Draw and rough sheet, Lectures and notes, Grade calculator and planner.
   Small live demos in plain CSS, no videos and no library.
4. Course catalogue, calendar, scam alert, share a resource, as today.
The "unofficial" line stays on the first screen.

## Step 3: "What's new" popup on the PYQ page
Four slides: Week wise, Ask AI, Draw, Rough sheet. "Try it" opens the student's chosen course, or CS3002 as the example.
Shown once per version, never when a link opened a course or paper directly, and again from a small "What's new" link.
Closes with Skip, Esc or a tap outside.

## Step 4: PYQ section
4a. Finding papers: problems 3, 4, 7 and 8.
4b. Question screen: problems 5, 6 and 13.
4c. After a paper: problem 9 (weak weeks work only in courses with week wise data).
4d. Week wise data: problem 2.

## Order I suggest
1. Quick fixes: 6, 7, 8, 10
2. PYQ page with tabs and search: 3, 4
3. Landing page: 1
4. "What's new" popup, after the tabs, so that "Try it" opens the final place
5. Question screen on phones: 5, 13
6. Week wise for Foundation: 2 (paid)
7. Result page, dashboard, links: 9, 11, 12

Each step: type check, build, sync test, screenshots on phone and laptop, then commit and push after a yes.

## Decisions for Vivek
1. Week wise sorting of about 18,000 questions uses the paid API. Rough guess $2 to $5; the exact figure comes from a
   small count before anything runs. Foundation and CS2005 alone are 10,418 questions.
2. Landing headline: past papers first (suggested), or keep courses first?
