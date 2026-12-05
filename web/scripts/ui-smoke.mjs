#!/usr/bin/env node
/**
 * Headless-Chrome smoke test for the built app.
 *
 *   1. npm run build && npm run start        (in another terminal)
 *   2. npm run smoke                         (this script)
 *
 * Verifies every route renders, then drives the real interactions a reviewer
 * uses: approve -> undo, reject validation -> confirm, tab navigation, mobile
 * overflow, dark mode. Uses the Chrome DevTools Protocol directly, so there is
 * no Playwright dependency.
 *
 * Env:
 *   BASE_URL     default http://localhost:3000
 *   CHROME_PATH  override browser binary (auto-detected otherwise)
 *   SMOKE_OUT    directory to also save screenshots (e.g. ./smoke-screens)
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = process.env.SMOKE_OUT ?? null;
if (OUT) mkdirSync(OUT, { recursive: true });

const CANDIDATES = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium-browser",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const CHROME = CANDIDATES.find((p) => existsSync(p));
if (!CHROME) {
  console.error("No Chrome/Edge binary found. Set CHROME_PATH.");
  process.exit(2);
}

const PORT = 9300 + Math.floor(Math.random() * 500);
const PROFILE = mkdtempSync(join(tmpdir(), "dwell-smoke-"));

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--hide-scrollbars",
    "about:blank",
  ],
  { stdio: "ignore" },
);
process.on("exit", () => chrome.kill());

const results = [];
const ok = (name, pass, detail = "") => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};

async function version() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return r.json();
    } catch {}
    await sleep(200);
  }
  throw new Error("browser did not start");
}

const v = await version();
const ws = new WebSocket(v.webSocketDebuggerUrl);
await new Promise((res, rej) => {
  ws.onopen = res;
  ws.onerror = rej;
});
let nextId = 0;
const pending = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id);
    pending.delete(m.id);
    if (m.error) reject(new Error(JSON.stringify(m.error)));
    else resolve(m.result);
  }
};
const send = (method, params = {}, sessionId) =>
  new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });

const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);
await S("Page.enable");
await S("Runtime.enable");

const evaluate = async (expression) => {
  const r = await S("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(`${r.exceptionDetails.text} :: ${expression}`);
  return r.result.value;
};

async function goto(path, { settle = 900 } = {}) {
  const res = await S("Page.navigate", { url: BASE + path });
  if (res.errorText) throw new Error(`navigate ${path}: ${res.errorText}`);
  for (let i = 0; i < 40; i++) {
    await sleep(150);
    const ready = await evaluate("document.readyState").catch(() => null);
    if (ready === "complete") break;
  }
  await sleep(settle);
  return evaluate("document.body ? document.body.innerText : ''");
}

async function shot(name) {
  if (!OUT) return;
  const { data } = await S("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, "base64"));
}

const clickButton = (label) =>
  evaluate(`(() => {
    const b = [...document.querySelectorAll("button")].find(x => x.textContent.trim() === ${JSON.stringify(label)});
    if (!b) return false;
    b.click();
    return true;
  })()`);

const clickLink = (label) =>
  evaluate(`(() => {
    const a = [...document.querySelectorAll("a")].find(x => x.textContent.trim().startsWith(${JSON.stringify(label)}));
    if (!a) return false;
    a.click();
    return true;
  })()`);

// ---------- 1. Every route renders ----------
const ROUTES = [
  ["/", ["Turn driver dwell into recovered revenue", "Why claims get paid", "How it works"]],
  ["/dashboard", ["Recovery overview", "Detected by broker", "Facilities with the most dwell", "Review Approvals", "View as table"]],
  ["/approvals", ["Approval queue", "Approve Claim"]],
  ["/approvals?tab=attention", ["Needs attention"]],
  ["/approvals?tab=decided", ["Decided"]],
  ["/approvals/clm-1041", ["Evidence ledger", "Contract clause", "Nothing is sent from this screen"]],
  ["/documents", ["Rate cons"]],
  ["/documents/doc-903", ["Detention clause extraction", "page 3", "medium confidence"]],
  ["/brokers", ["Brokers"]],
  ["/brokers/TQL", ["Claims", "Detected"]],
  ["/facilities", ["Facilities"]],
  ["/facilities/Sycamore%20DC%20%E2%80%94%20Plainfield%2C%20IN", ["Average dwell", "Claims at this facility"]],
  ["/settings", ["Settings"]],
  ["/drivers", ["Drivers", "Total dwell by driver", "Driver rollups"]],
  ["/drivers/Marcus%20Bell", ["Marcus Bell", "Average dwell", "Claims on this driver's loads"]],
  ["/admin", ["Admin", "Ridgeline Freight LLC", "Members", "Dispatcher"]],
  ["/signin", ["Sign In", "Password"]],
  ["/signup", ["Create An Account", "Email", "Password"]],
  ["/legal/terms", ["Terms Of Service", "Draft template", "Limitation of liability"]],
  ["/legal/privacy", ["Privacy Policy", "AI processing", "Retention"]],
  ["/does-not-exist", ["Not found", "Back to Dashboard"]],
];

await S("Emulation.setDeviceMetricsOverride", { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });

for (const [path, markers] of ROUTES) {
  const text = (await goto(path)).toLowerCase();
  const missing = markers.filter((m) => !text.includes(m.toLowerCase()));
  ok(`route ${path}`, missing.length === 0, missing.length ? `missing: ${missing.join(", ")}` : "");
}

// ---------- 2. Approve -> toast -> undo ----------
await goto("/approvals");
const before = await evaluate(`document.querySelectorAll("article").length`);
ok("approvals: cards rendered", before >= 2, `${before} cards`);
ok("approve: button clicked", await clickButton("Approve Claim"));
await sleep(500);
const afterApprove = await evaluate(`document.querySelectorAll("article").length`);
const toastText = await evaluate(`document.querySelector('[role="status"]')?.innerText ?? ""`);
ok("approve: card removed", afterApprove === before - 1, `${before} → ${afterApprove}`);
ok("approve: undo toast", toastText.includes("approved") && /still waiting|Queue is clear/.test(toastText), toastText.replace(/\n/g, " | "));
await shot("approvals-undo-toast");
ok("undo: button clicked", await clickButton("Undo"));
await sleep(600);
const afterUndo = await evaluate(`document.querySelectorAll("article").length`);
const toastGone = await evaluate(`!document.querySelector('[role="status"]')`);
ok("undo: card restored", afterUndo === before, `${afterApprove} → ${afterUndo}`);
ok("undo: toast dismissed", toastGone);

// ---------- 3. Reject validation + reason ----------
ok("reject: form opened", await clickButton("Reject Claim"));
await sleep(200);
ok("reject: confirm clicked empty", await clickButton("Confirm Reject"));
await sleep(200);
const alertText = await evaluate(`document.querySelector('[role="alert"]')?.innerText ?? ""`);
const focused = await evaluate(`document.activeElement?.tagName ?? ""`);
ok("reject: inline validation", alertText.includes("10 characters"), alertText);
ok("reject: focus moved to textarea", focused === "TEXTAREA", focused);

await evaluate(`(() => {
  const ta = document.querySelector("textarea");
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
  setter.call(ta, "Appointment mismatch — gate log shows a different arrival window.");
  ta.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
})()`);
await sleep(100);
ok("reject: confirm clicked with reason", await clickButton("Confirm Reject"));
await sleep(500);
const rejectToast = await evaluate(`document.querySelector('[role="status"]')?.innerText ?? ""`);
ok("reject: card removed + toast", rejectToast.includes("rejected"), rejectToast.replace(/\n/g, " | "));

// ---------- 4. Tab navigation ----------
ok("tab: clicked Needs attention", await clickLink("Needs attention"));
await sleep(800);
const tabUrl = await evaluate("location.search");
const current = await evaluate(
  `document.querySelector('nav[aria-label="Approval views"] a[aria-current="page"]')?.textContent.trim() ?? ""`,
);
ok("tab: URL reflects state", tabUrl.includes("tab=attention"), tabUrl);
ok("tab: aria-current on active tab", current.startsWith("Needs attention"), current);

// ---------- 5. Accounts skeleton: inline validation, submit goes nowhere ----------
await goto("/signin");
const fillInput = (id, value) =>
  evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)});
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(el, ${JSON.stringify(value)});
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  })()`);
await fillInput("email", "not-an-email");
await fillInput("password", "short");
ok("signin: submit clicked with bad email", await clickButton("Sign In"));
await sleep(200);
const authAlert = await evaluate(`document.querySelector('[role="alert"]')?.innerText ?? ""`);
ok("signin: inline validation", authAlert.includes("valid email"), authAlert);
ok("signin: form still pending", await evaluate(`!!document.getElementById("email")`));
await fillInput("email", "dispatcher@ridgeline.example");
await fillInput("password", "long-enough-password");
await evaluate(`document.querySelector("form")?.requestSubmit()`);
await sleep(200);
const authStatus = await evaluate(`document.querySelector('form [role="status"], main [role="status"]')?.innerText ?? ""`);
ok("signin: valid submit shows preview notice", authStatus.includes("backend"), authStatus.replace(/\n/g, " | "));

// ---------- 6. Mobile width: no horizontal overflow ----------
await S("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
for (const path of ["/", "/dashboard", "/approvals", "/drivers", "/admin", "/signin", "/legal/privacy"]) {
  await goto(path, { settle: 800 });
  const overflow = await evaluate("document.documentElement.scrollWidth - window.innerWidth");
  ok(`mobile 390px ${path}: no horizontal overflow`, overflow <= 1, `overflow ${overflow}px`);
}
await goto("/");
await shot("home-mobile");

// ---------- 7. Dark mode ----------
await S("Emulation.setDeviceMetricsOverride", { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "dark" }] });
await goto("/dashboard");
const bg = await evaluate("getComputedStyle(document.body).backgroundColor");
await shot("dashboard-dark");
ok("dark mode: body background dark", bg === "rgb(16, 32, 43)", bg);

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (OUT) writeFileSync(join(OUT, "results.json"), JSON.stringify(results, null, 2));
await send("Browser.close").catch(() => {});
process.exit(failed.length ? 1 : 0);
