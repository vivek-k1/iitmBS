(() => {
  const url = "https://fyryeekwkvropkqfshea.supabase.co";
  const key = "sb_publishable_UaS6lZuoDCFTPKW7j9rtpA_p4ydEV_h";
  const activity = ["pointerdown", "keydown", "scroll", "touchstart", "wheel"];
  let visitor = "";
  try {
    visitor = localStorage.getItem("companion-visitor") || "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(visitor)) {
      visitor = crypto.randomUUID();
      localStorage.setItem("companion-visitor", visitor);
    }
  } catch {
    return;
  }
  const headers = { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" };
  const rpc = (name, body) => fetch(url + "/rest/v1/rpc/" + name, { method: "POST", headers, body: JSON.stringify(body) }).catch(() => undefined);
  void rpc("record_traffic", { p_visitor: visitor, p_course: null, p_full: false });
  let lastAction = Date.now();
  let pending = 0;
  const touch = () => { lastAction = Date.now(); };
  const send = () => {
    const seconds = pending;
    if (!seconds) return;
    pending = 0;
    void rpc("record_pyq_time", { p_visitor: visitor, p_seconds: seconds });
  };
  setInterval(() => {
    if (document.visibilityState === "visible" && document.hasFocus() && Date.now() - lastAction < 120000) pending += 5;
    if (pending >= 60) send();
  }, 5000);
  activity.forEach((name) => addEventListener(name, touch, { passive: true }));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") send(); });
  addEventListener("pagehide", send);
})();
