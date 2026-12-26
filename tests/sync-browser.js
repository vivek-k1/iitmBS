async (page) => {
  const launchUrl = new URL(page.url())
  const site = launchUrl.origin
  const term = launchUrl.searchParams.get("term")
  const host = "companion-sync.supabase.test"
  const authKey = "sb-companion-sync-auth-token"
  const practiceId = "cs1002-test-quiz1"
  const practicePaper = {
    id: practiceId, code: "CS1002", examType: "quiz1", term, slot: "NA",
    passages: [],
    questions: ["generated", "official"].map((source, index) => ({
      questionId: practiceId + "-q" + (index + 1), paperQNumber: String(index + 1), type: "mcq",
      marks: 1, stemHtml: "<p>Example question</p>", stemFigures: [], options: [{ id: "a", html: "Option A", figure: null }],
      answer: { source, optionIds: ["a"] }, solution: { status: "missing", steps: [] },
    })),
  }
  const practiceCatalog = {
    papers: [
      { id: practiceId, code: "CS1002", examType: "quiz1", term: "2026T3", slot: "NA", parseStatus: "ok" },
      { id: "cs1002-test-quiz2", code: "CS1002", examType: "quiz2", term: "2026T3", slot: "NA", parseStatus: "ok" },
    ],
  }
  const formatReports = []
  const uidA = "9d574e99-98ad-4712-96a8-a04639000001",
    uidB = "9d574e99-98ad-4712-96a8-a04639000002"
  const initialVersion = "2026-01-01T00:00:00.000Z"
  const cloud = {
    codes: ["CS1002"],
    marks: { CS1002: { inputs: { Qz1: 55, PE1: 42 }, updated_at: initialVersion } },
    plan: {
      track: "ba",
      nptel: 0,
      apprenticeship: 0,
      grades: {},
      start_term: "2023f1",
      terms: {},
      updated_at: initialVersion,
    },
  }
  const other = { codes: ["CS1002"], marks: {}, plan: null }
  const studentReport = {
    id: "student-report", course_code: "CS1002", kind: "broken_link", status: "pending",
    payload: { label: "Student-reported notes", url: "https://example.test/notes" },
    created_at: initialVersion, profiles: { display_name: "Test student", is_iitm: false },
  }
  const automatedFinding = {
    id: "test-finding", location: "CS1002", label: "Lecture slides", url: "https://example.test/slides",
    detail: "HTTP 404", checked_at: initialVersion, reviewed: true, verdict: null,
  }
  let verdictColumnAvailable = true
  const db = new Map([
    [uidA, cloud],
    [uidB, other],
  ])
  const browser = page.context().browser(),
    contexts = [],
    results = {},
    requests = []
  let conflict = false,
    conflicts = 0
  const fail = (reason) => {
    throw Error(reason)
  }
  const pause = (ms) => new Promise((r) => setTimeout(r, ms))
  const poll = async (check, message) => {
    for (let i = 0; i < 80; i++) {
      if (await check()) return
      await pause(100)
    }
    fail(message)
  }
  const makeSession = (uid) => {
    const exp = Math.floor(Date.now() / 1000) + 3600
    const encode = (data) =>
      btoa(JSON.stringify(data)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_")
    return {
      access_token:
        encode({ alg: "HS256", typ: "JWT" }) +
        "." +
        encode({ sub: uid, exp, role: "authenticated" }) +
        ".mock",
      refresh_token: "mock-refresh",
      token_type: "bearer",
      expires_at: exp,
      user: {
        id: uid,
        email: "review@example.test",
        aud: "authenticated",
        role: "authenticated",
        app_metadata: {},
        user_metadata: { full_name: "Review fixture" },
      },
    }
  }
  async function device(uid, { legacyGuest = false, missMyCoursesPrecache = false } = {}) {
    const context = await browser.newContext({ isMobile: true, hasTouch: true })
    contexts.push(context)
    if (missMyCoursesPrecache) {
      await context.addCookies([{ name: "companion-test-precache", value: "miss", url: site }])
    }
    await context.addInitScript(
      ({ authKey, session, legacyGuest, term }) => {
        if (!sessionStorage.getItem("test-seeded")) {
          if (session) localStorage.setItem(authKey, JSON.stringify(session))
          if (legacyGuest) {
            localStorage.setItem("companion-enroll-" + term, JSON.stringify(["CS1002"]))
            localStorage.setItem("companion-scores-" + term + "-CS1002", JSON.stringify({ Qz1: 47 }))
          }
          sessionStorage.setItem("test-seeded", "yes")
        }
      },
      { authKey, session: uid ? makeSession(uid) : null, legacyGuest, term },
    )
    let disconnected = false
    await context.route("https://companion-pyq.test/papers/" + practiceId + ".json", (route) =>
      route.fulfill({ json: practicePaper, headers: { "Access-Control-Allow-Origin": "*" } }),
    )
    // catalog.json always loads from the site's own origin now (see pyqCatalogUrl), never
    // from the NEXT_PUBLIC_PYQ_DATA_URL test host — match with or without a query string,
    // since the app cache-busts this fetch with "?v=<timestamp>".
    await context.route(new RegExp("^" + site.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "/pyq/catalog\\.json(\\?.*)?$"), (route) =>
      route.fulfill({ json: practiceCatalog, headers: { "Access-Control-Allow-Origin": "*" } }),
    )
    await context.route(new RegExp("^https://" + host.replace(/\./g, "\\.") + "/"), async (route) => {
      const req = route.request(),
        url = new URL(req.url()),
        method = req.method(),
        table = url.pathname.split("/").pop()
      const headers = {
        "access-control-allow-origin": "*",
        "access-control-allow-headers": "*",
        "access-control-allow-methods": "*",
      }
      const reply = (json, status = 200) => route.fulfill({ headers, status, json })
      const empty = (status = 204) => route.fulfill({ headers, status })
      const eq = (k) => url.searchParams.get(k)?.slice(3)
      let user
      try {
        user = JSON.parse(
          atob(req.headers().authorization.split(" ")[1].split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
        ).sub
      } catch {}
      const state = db.get(user)
      requests.push({ method, table, user, disconnected })
      if (disconnected) return route.abort("internetdisconnected")
      if (method === "OPTIONS") return empty()
      if (table === "logout") return empty()
      if (!state) return reply([])
      if (table === "profiles")
        return reply([{ id: user, display_name: "Review fixture", role: user === uidA ? "moderator" : "student", is_iitm: false }])
      const body = () => req.postDataJSON()
      if (table === "suggestions") {
        if (method === "POST") {
          formatReports.push(body())
          return empty(201)
        }
        return reply([studentReport])
      }
      if (table === "link_check_findings") {
        if (!verdictColumnAvailable && url.searchParams.get("select")?.includes("verdict")) {
          return reply({ code: "42703", message: "Column does not exist" }, 400)
        }
        if (method === "PATCH") {
          automatedFinding.reviewed = body().reviewed
          automatedFinding.verdict = body().verdict ?? null
          return reply({ id: automatedFinding.id })
        }
        const reviewed = eq("reviewed")
        const verdict = eq("verdict")
        return reply(
          (!reviewed || reviewed === String(automatedFinding.reviewed)) &&
          (!verdict || verdict === (automatedFinding.verdict ?? "null")) ? [automatedFinding] : [],
        )
      }
      if (table === "enrollments") {
        if (method === "DELETE") {
          const filter = url.searchParams.get("course_code")
          if (!filter) fail("Enrollment write removed an entire term")
          const removing = filter
            .slice(4, -1)
            .split(",")
            .map((s) => s.replace(/"/g, ""))
          state.codes = state.codes.filter((c) => !removing.includes(c))
          return empty()
        }
        if (method === "POST") {
          state.codes = [...new Set([...state.codes, ...body().map((r) => r.course_code)])]
          return empty(201)
        }
        return reply(state.codes.map((course_code) => ({ course_code })))
      }
      if (table === "scores" || table === "degree_plans") {
        const planner = table === "degree_plans"
        const code = eq("course_code") ?? (method === "POST" ? body().course_code : null)
        const row = () => (planner ? state.plan : state.marks[code])
        const store = (value) => {
          if (planner) state.plan = value
          else state.marks[code] = value
        }
        if (method === "POST") {
          if (row()) return reply({ code: "23505", message: "duplicate row" }, 409)
          store(body())
          return empty(201)
        }
        if (method === "PATCH") {
          if (planner && conflict && user === uidA) {
            conflict = false
            conflicts++
            state.plan = {
              ...state.plan,
              updated_at: "2030-01-01T00:00:00.000Z",
              terms: {
                ...state.plan.terms,
                "2023f3": { ...state.plan.terms["2023f3"], MA1003: "A" },
              },
            }
          }
          if (!row() || row().updated_at !== eq("updated_at")) return reply(null)
          store({ ...row(), ...body() })
          return reply({ updated_at: row().updated_at })
        }
        return reply(row() ? [row()] : [])
      }
      return reply([])
    })
    const p = await context.newPage()
    p.setDefaultTimeout(10000)
    await p.setViewportSize({ width: 390, height: 844 })
    return {
      p,
      offline: async (value) => {
        disconnected = value
        await context.setOffline(value)
      },
    }
  }
  async function visit(p, path, heading) {
    await p.goto(site + path, { waitUntil: "domcontentloaded" })
    await p.getByRole("heading", { name: heading, exact: true }).first().waitFor()
  }
  const myCourses = "/tools/my-term/",
    planner = "/tools/planner/"
  const picksStatus = (p) => p.getByRole("status", { name: "Course picks sync" })
  const marksStatus = (p) => p.getByRole("status", { name: "Selected course marks sync" })
  const status = async (locator, text) =>
    poll(async () => (await locator.innerText()) === text, "Did not see sync status " + text)
  const plannerStatus = (p) => p.getByRole("status", { name: "Planner sync" })
  const picks = (p) => p.locator("#your-courses article").getByRole("link")
  const mark = (p, name = "Quiz 1") => p.locator("#score-needed").getByRole("textbox", { name, exact: true })
  const grade = (p, code) => p.getByRole("combobox", { name: "Grade for " + code })
  const val = async (locator, value) =>
    poll(async () => (await locator.inputValue()) === value, "Did not see value " + value)
  async function pick(p, code) {
    await p.getByRole("textbox", { name: "Find a course" }).fill(code)
    await p
      .getByRole("button", { name: new RegExp(code + ".*Add", "i") })
      .first()
      .click()
  }
  try {
    const fresh = await device(uidA)
    const courseRelease = (value) => fresh.p.context().addCookies([{
      name: "companion-test-courses-release", value, url: site,
    }])
    const bundleVersion = async () => fresh.p.evaluate(async () =>
      (await caches.match(location.href))?.headers.get("x-companion-test-release"))
    await courseRelease("old")
    await visit(fresh.p, myCourses, "My courses")
    await val(mark(fresh.p), "55")
    await poll(async () => (await bundleVersion()) === "old", "The old My Courses page was not cached")
    await fresh.p.goto(site + "/", { waitUntil: "domcontentloaded" })
    await courseRelease("new")
    const [freshPage] = await Promise.all([
      fresh.p.waitForResponse((response) =>
        response.request().isNavigationRequest() && new URL(response.url()).pathname === myCourses),
      fresh.p.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "My courses", exact: true }).click(),
    ])
    if (freshPage.headers()["x-companion-test-release"] !== "new") fail("My Courses served stale HTML on the first online visit")
    await val(mark(fresh.p), "55")
    await poll(async () => (await bundleVersion()) === "new", "The fresh document did not replace the offline copy")
    await fresh.offline(true)
    const offlinePage = await fresh.p.reload({ waitUntil: "domcontentloaded" })
    if (offlinePage.headers()["x-companion-test-release"] !== "new") fail("The latest My Courses page did not reload offline")
    await val(mark(fresh.p), "55")
    await status(picksStatus(fresh.p), "Offline")
    await fresh.offline(false)
    results.freshMyCourses = "The first online My Courses visit used the latest page and cached it for an offline phone reload"

    const a = await device(uidA, { missMyCoursesPrecache: true }),
      p = a.p
    await p.setViewportSize({ width: 320, height: 568 })
    await visit(p, myCourses, "My courses")
    await val(mark(p), "55")
    await pick(p, "MA1001")
    await poll(() => cloud.codes.includes("MA1001"), "Online enrollment did not save")
    await mark(p).fill("61")
    await poll(() => cloud.marks.CS1002.inputs.Qz1 === 61, "Online mark did not save")
    if (cloud.marks.CS1002.inputs.PE1 !== 42) fail("A different mark was overwritten")
    await poll(
      () => p.evaluate(async () => Boolean(navigator.serviceWorker?.controller && await caches.match(location.href))),
      "The first My Courses visit did not cache the page after the missed precache",
    )
    await status(picksStatus(p), "Synced")
    await status(marksStatus(p), "Synced")
    await a.offline(true)
    await status(picksStatus(p), "Offline")
    await status(marksStatus(p), "Offline")
    await mark(p).fill("86")
    await mark(p, "OPPE 1").fill("")
    await p.getByRole("button", { name: "Remove MA1001", exact: true }).click()
    await pick(p, "MA1002")
    await val(mark(p), "86")
    await status(picksStatus(p), "Offline")
    await status(marksStatus(p), "Offline")
    await p.reload({ waitUntil: "domcontentloaded" })
    await val(mark(p), "86")
    await val(mark(p, "OPPE 1"), "")
    await status(picksStatus(p), "Offline")
    await status(marksStatus(p), "Offline")
    await p.getByRole("button", { name: "Remove MA1002", exact: true }).waitFor()
    if (await p.getByRole("button", { name: "Remove MA1001", exact: true }).count()) fail("A removed course reappeared offline")
    await a.offline(false)
    await poll(
      () =>
        cloud.codes.includes("MA1002") && !cloud.codes.includes("MA1001") &&
        cloud.marks.CS1002.inputs.Qz1 === 86 &&
        !("PE1" in cloud.marks.CS1002.inputs),
      "Offline picks or marks were not synced",
    )
    await status(picksStatus(p), "Synced")
    await status(marksStatus(p), "Synced")
    await p.reload({ waitUntil: "domcontentloaded" })
    await val(mark(p), "86")
    await val(mark(p, "OPPE 1"), "")
    await status(picksStatus(p), "Synced")
    await status(marksStatus(p), "Synced")
    await p.getByRole("button", { name: "Remove MA1002", exact: true }).click()
    await poll(() => cloud.codes.length === 1 && cloud.codes[0] === "CS1002", "Test course cleanup did not sync")
    results.offlineCoursesAndMarks = "First-visit offline reload kept pending course additions, removals, changed marks and cleared marks; reconnect synced them"

    await visit(p, planner, "Degree planner")
    await grade(p, "MA1001").waitFor()
    await p.getByRole("button", { name: "Next", exact: true }).click()
    await grade(p, "MA1001").selectOption("A")
    await poll(() => cloud.plan.terms["2023f1"]?.MA1001 === "A", "Online planner write failed")
    await p.getByText("Synced", { exact: true }).first().waitFor()
    await poll(
      () => p.evaluate(() => Boolean(navigator.serviceWorker?.controller)),
      "Offline service worker inactive",
    )
    await a.offline(true)
    await status(plannerStatus(p), "Offline")
    await grade(p, "MA1001").selectOption("S")
    await status(plannerStatus(p), "Offline")
    await p.reload({ waitUntil: "domcontentloaded" })
    await val(grade(p, "MA1001"), "S")
    await status(plannerStatus(p), "Offline")
    const b = await device(uidA)
    await visit(b.p, planner, "Degree planner")
    await grade(b.p, "HS1001").waitFor()
    await b.p.getByRole("button", { name: "Next", exact: true }).click()
    await b.p.getByRole("button", { name: "Next", exact: true }).click()
    await grade(b.p, "HS1001").selectOption("A")
    await poll(() => cloud.plan.terms["2023f2"]?.HS1001 === "A", "Second-device planner write failed")
    conflict = true
    await a.offline(false)
    await poll(() => cloud.plan.terms["2023f1"]?.MA1001 === "S", "Offline planner update did not merge")
    await status(plannerStatus(p), "Synced")
    if (
      cloud.plan.terms["2023f2"]?.HS1001 !== "A" ||
      cloud.plan.terms["2023f3"]?.MA1003 !== "A" ||
      conflicts !== 1
    )
      fail("A concurrent plan edit was lost")
    await p.getByText("Synced", { exact: true }).first().waitFor()
    await p.getByRole("button", { name: "Next", exact: true }).click()
    await val(grade(p, "HS1001"), "A")
    await grade(p, "MA1002").selectOption("B")
    await poll(() => cloud.plan.terms["2023f2"]?.MA1002 === "B", "Follow-up planner edit did not save")
    if (cloud.plan.terms["2023f2"]?.HS1001 !== "A") fail("Follow-up edit removed merged grade")
    results.planner =
      "Offline refresh, concurrent additions, conditional write retry, and follow-up edit passed"

    await b.p.reload({ waitUntil: "domcontentloaded" })
    await val(grade(b.p, "MA1002"), "B")
    await a.offline(true)
    await grade(p, "HS1001").selectOption("B")
    await grade(p, "MA1002").selectOption("S")
    await grade(b.p, "HS1001").selectOption("S")
    await grade(b.p, "MA1002").selectOption("A")
    await poll(
      () => cloud.plan.terms["2023f2"].HS1001 === "S" && cloud.plan.terms["2023f2"].MA1002 === "A",
      "Other device's grades did not reach the server",
    )
    await a.offline(false)
    const gradeReview = p.getByRole("region", { name: "Review grade conflicts" })
    await gradeReview.waitFor()
    await p.reload({ waitUntil: "domcontentloaded" })
    const humanities = gradeReview.getByRole("listitem").filter({ hasText: "HS1001" })
    const maths = gradeReview.getByRole("listitem").filter({ hasText: "MA1002" })
    await humanities.getByRole("button", { name: "Keep on this device · B" }).click()
    if (cloud.plan.terms["2023f2"].HS1001 !== "S") fail("Planner synced before the other conflict was resolved")
    await maths.getByRole("button", { name: "Use synced grade · A" }).click()
    await poll(
      () => cloud.plan.terms["2023f2"].HS1001 === "B" && cloud.plan.terms["2023f2"].MA1002 === "A",
      "Selected conflict values did not sync",
    )
    await status(p.getByRole("status", { name: "Planner sync" }), "Synced")
    results.gradeConflicts = "Same-grade edits stayed pending through reload and both resolution choices synced"

    await visit(b.p, myCourses, "My courses")
    await b.p.getByRole("button", { name: "Remove CS1002", exact: true }).click()
    await poll(() => cloud.codes.length === 0, "Second device did not clear the last pick")
    await visit(p, myCourses, "My courses")
    await poll(async () => (await picks(p).count()) === 0, "Older device resurrected the last removed pick")
    if (cloud.codes.length !== 0) fail("Older browser restored a removed pick")
    results.emptyList = "Empty server list stayed empty"

    await pick(p, "MA1001")
    await poll(() => cloud.codes.includes("MA1001"), "First account pick did not reach cloud before switch")
    await visit(p, "/moderate/", "Moderation")
    const queue = p.getByRole("list", { name: "Review queue" })
    await queue.getByText("Student-reported notes").waitFor()
    const finding = queue.getByRole("listitem").filter({ hasText: "Lecture slides" })
    await finding.getByText(/CS1002 · Programming in Python · Automated check/).waitFor()
    await p.getByRole("combobox", { name: "Source" }).selectOption("automated")
    await queue.getByText("Student-reported notes").waitFor({ state: "hidden" })
    await finding.getByText(/Reviewed without a verdict/).waitFor()
    await finding.getByRole("button", { name: "Confirm broken" }).click()
    await finding.waitFor({ state: "hidden" })
    await p.getByRole("combobox", { name: "Status" }).selectOption("confirmed_broken")
    await finding.getByText(/Confirmed broken/).waitFor()
    await finding.getByRole("button", { name: "Link works" }).click()
    await finding.waitFor({ state: "hidden" })
    await p.getByRole("combobox", { name: "Status" }).selectOption("working")
    await finding.getByRole("button", { name: "Reopen" }).click()
    await poll(() => !automatedFinding.reviewed && automatedFinding.verdict === null, "Finding was not reopened")
    verdictColumnAvailable = false
    await visit(p, "/moderate/", "Moderation")
    await p.getByText("Apply migration 0015 to record link verdicts.").waitFor()
    await finding.getByRole("button", { name: "Mark reviewed" }).waitFor()
    results.moderation = "Moderation kept existing reviews and supported both verdicts, filtering, and reopening"

    await visit(p, "/account/", "Your account")
    await p.evaluate(() => { window.beforeSignOut = true })
    await p.getByRole("button", { name: "Sign out", exact: true }).click()
    await poll(
      () => p.evaluate((k) => localStorage.getItem(k) === null, authKey).catch(() => false),
      "Sign out did not clear local session",
    )
    // Sign-out reloads the page. Wait for the new one, or the next step would run in a page that is going away.
    await poll(
      () => p.evaluate(() => !window.beforeSignOut && document.readyState !== "loading").catch(() => false),
      "Sign out did not reload the page",
    )
    await p.evaluate(({ authKey, session }) => localStorage.setItem(authKey, JSON.stringify(session)), {
      authKey,
      session: makeSession(uidB),
    })
    await visit(p, myCourses, "My courses")
    await val(mark(p), "")
    if ((await picks(p).count()) !== 1 || other.codes.length !== 1 || Object.keys(other.marks).length)
      fail("Account inherited old synchronized data")
    results.accountIsolation = "Account B kept its own course and did not see Account A's saved mark"

    const guest = await device(null, { legacyGuest: true })
    await visit(guest.p, myCourses, "My courses")
    await val(mark(guest.p), "47")
    await status(picksStatus(guest.p), "Saved on this device")
    await status(marksStatus(guest.p), "Saved on this device")
    results.statusLabels = "Local, offline and reconnected sync labels matched the browser state"
    results.legacyGuest = "Pre-update guest course and mark migrated on a browser with no sign-in history"

    await guest.p.clock.setFixedTime(new Date("2026-12-17T12:00:00Z"))
    await visit(guest.p, "/", "Everything for your IIT Madras BS, in one place.")
    const pastPapers = guest.p.getByRole("link", { name: "Practise past papers", exact: true })
    if (!(await pastPapers.getAttribute("href"))?.startsWith("/practice")) fail("Home past papers shortcut did not open Practice")
    results.home = "Home linked directly to Practice"

    const library = guest.p
    await library.setViewportSize({ width: 320, height: 568 })
    await visit(library, "/practice/?code=CS1002&exam=quiz1", "PYQ practice")
    const startPaper = library.getByRole("link", { name: "2026T3, Start", exact: true })
    await startPaper.tap()
    await library.getByRole("heading", { name: "Question 1", exact: true }).waitFor()
    await library.getByRole("link", { name: "Back", exact: true }).tap()
    await library.waitForURL((url) => url.pathname === "/practice/" && url.searchParams.get("code") === "CS1002" && url.searchParams.get("exam") === "quiz1")
    await library.waitForLoadState("networkidle")
    await library.getByRole("heading", { name: /^CS1002/ }).waitFor()
    if ((await library.getByRole("tab", { name: "Papers", exact: true }).getAttribute("aria-selected")) !== "true") fail("Going back did not open the course papers")
    if (!(await startPaper.isVisible())) fail("An untouched paper appeared as resumable")
    if (!(await startPaper.getAttribute("href"))?.includes("&fresh=1")) fail("Start would carry over the untouched attempt's timer")
    await startPaper.tap()
    await library.getByRole("button", { name: /Option A/ }).tap()
    await library.getByRole("link", { name: "Back", exact: true }).tap()
    const resumePaper = library.getByRole("link", { name: "2026T3, Resume", exact: true })
    await resumePaper.waitFor() // Back goes through the browser history, so the tap does not wait for the page.
    const neighboringBookmark = practiceId + "-s2-q1"
    await library.evaluate((id) => localStorage.setItem("companion-pyq-bookmarks", JSON.stringify([id])), neighboringBookmark)
    await resumePaper.tap()
    await library.getByRole("button", { name: "Bookmark", exact: true }).tap()
    const bookmarks = () => library.evaluate(() => JSON.parse(localStorage.getItem("companion-pyq-bookmarks")))
    if (JSON.stringify(await bookmarks()) !== JSON.stringify([neighboringBookmark, practiceId + "-q1"])) {
      fail("Bookmarking changed or duplicated a bookmark from another paper")
    }
    await library.getByRole("button", { name: "Bookmarked", exact: true }).tap()
    if (JSON.stringify(await bookmarks()) !== JSON.stringify([neighboringBookmark])) fail("Removing a bookmark changed another paper")
    for (const name of ["Clear response", "Mark for review & next"]) {
      await library.getByRole("button", { name: "More options", exact: true }).tap()
      await library.getByRole("menuitem", { name, exact: true }).tap()
    }
    await library.getByRole("heading", { name: "Question 2", exact: true }).waitFor()
    await library.getByRole("link", { name: "Back", exact: true }).tap()
    await resumePaper.waitFor()
    const attempt = await library.evaluate((id) => JSON.parse(localStorage.getItem("companion-pyq-attempt-" + id)), practiceId)
    if (attempt.index !== 1 || attempt.responses[practiceId + "-q1"].status !== "marked" ||
        attempt.responses[practiceId + "-q2"].status !== "not_answered") fail("Mark for review & next did not save both question states")

    await p.setViewportSize({ width: 320, height: 780 })
    await p.clock.install()
    await visit(p, "/practice/session/?paper=" + practiceId, "Question 1")
    const clock = p.getByLabel("Time remaining")
    if (await clock.count()) fail("A new paper did not open in learning mode")
    await p.getByRole("button", { name: "CBT mode", exact: true }).click()
    const remaining = async () => {
      const [minutes, seconds] = (await clock.innerText()).split(":").map(Number)
      return minutes * 60 + seconds
    }
    await p.clock.runFor(12000)
    if ((await remaining()) > 3588) fail("CBT timer did not count down")
    await p.reload({ waitUntil: "domcontentloaded" })
    await clock.waitFor()
    if ((await remaining()) > 3588) fail("Refresh restored elapsed time")
    await p.getByRole("button", { name: "Pause", exact: true }).click()
    const pausedAt = await remaining()
    await p.clock.runFor(5000)
    await p.reload({ waitUntil: "domcontentloaded" })
    await p.getByRole("button", { name: "Resume", exact: true }).waitFor()
    if ((await remaining()) !== pausedAt) fail("A paused timer advanced")
    const palette = p.locator("#pyq-palette")
    if (await palette.isVisible()) fail("Mobile palette covered the initial question")
    await p.getByRole("button", { name: "Learning mode", exact: true }).click()
    if (await p.locator("main header").evaluate((el) => el.scrollWidth > el.clientWidth)) fail("Mobile practice header overflowed")
    await p.getByRole("button", { name: "Show answer", exact: true }).click()
    await p.getByText(/Generated practice key/).waitFor()
    await p.getByRole("button", { name: "Report a problem", exact: true }).click()
    await p.getByText("Question or options look broken", { exact: true }).click()
    await p.getByRole("textbox", { name: /^Why\?/ }).fill("The question format needs review")
    await p.getByRole("button", { name: "Send report", exact: true }).click()
    await p.getByText("Thanks. Your report went to Moderation.", { exact: true }).waitFor()
    const sentReport = formatReports[0]
    if (sentReport.kind !== "correction" || sentReport.course_code !== "CS1002" ||
        sentReport.user_id !== uidB || !sentReport.payload.desc.includes(practiceId + "-q1") ||
        !sentReport.payload.desc.includes("Question or options look broken") ||
        !sentReport.payload.url.includes("?paper=" + practiceId + "&q=" + practiceId + "-q1")) fail("Problem report omitted question context")
    await p.getByRole("button", { name: "Palette", exact: true }).click()
    await palette.getByRole("button", { name: "Submit exam", exact: true }).click()
    await p.getByRole("button", { name: "Submit now", exact: true }).click()
    await p.getByText(/2 of 2 have answer keys · 1 official · 1 generated/).waitFor()
    results.practice = "PYQ filters, progress, bookmarks, question navigation, timer, mobile controls, keys and problem reporting passed"
    return results
  } catch (e) {
    return {
      ...results,
      error: e.message,
      lastRequests: requests
        .slice(-12)
        .map(({ method, table, disconnected }) => ({ method, table, disconnected })),
    }
  } finally {
    for (const context of contexts) await context.close()
  }
}
