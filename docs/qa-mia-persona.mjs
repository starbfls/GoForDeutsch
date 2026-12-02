// Run only with an isolated DATA_DIR; this script creates fictional test accounts.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { writeFile } from "node:fs/promises";
import { send, evaluate, until, click, tap, screenshot, assert, errors, base, socket } from "./qa-cdp.mjs";

assert(process.env.DATA_DIR?.endsWith(".qa-data-mia-persona-ui"), "isolated persona database required");
const python = resolve("backend/venv/Scripts/python.exe");
const checks = [];
const record = (name) => { checks.push(name); console.log("Passed:", name); };
const setValue = (selector, value) => evaluate("(()=>{const e=document.querySelector(" + JSON.stringify(selector) + ");const proto=e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:e.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(e," + JSON.stringify(value) + ");e.dispatchEvent(new Event('input',{bubbles:true}));if(e.tagName==='SELECT')e.dispatchEvent(new Event('change',{bubbles:true}));})()");
const selectUnit = async (id, title) => {
  await setValue(".unit-selector select", id);
  await until("document.querySelector('h1')?.innerText===" + JSON.stringify(title), "select " + title);
};
const topic = (label) => evaluate("[...document.querySelectorAll('.qa-topics button')].find(b=>b.textContent===" + JSON.stringify(label) + ").click()");
const nav = async (label, selector) => {
  await click('button[aria-label="' + label + '"]');
  await until("Boolean(document.querySelector(" + JSON.stringify(selector) + "))", label);
};
const lessons = JSON.parse(execFileSync(python, ["-B", resolve("docs/export-qa-lessons.py")], {
  env: { ...process.env, GFD_QA_UNIT: "einkaufen" }, encoding: "utf8",
}));
const finish = async (mission) => {
  for (const step of mission.steps) {
    await until("document.querySelector('.exercise-panel')?.dataset.step===" + JSON.stringify(step.id), "step " + step.id);
    await setValue("#german-answer", step.answer);
    await click(".exercise-bottom > .primary-button");
    await until("Boolean(document.querySelector('.answer-feedback.correct'))", "correct " + step.id);
    await click(".answer-continue");
  }
  await until("Boolean(document.querySelector('.completion'))", "completion");
};
let capture = false;
let held = null;
const onPaused = async ({ data }) => {
  const message = JSON.parse(data);
  if (message.method !== "Fetch.requestPaused") return;
  const { requestId, request } = message.params;
  if (capture && !held && request.url.includes("/api/learning/bootstrap")) {
    held = requestId;
    capture = false;
  } else {
    await send("Fetch.continueRequest", { requestId });
  }
};

try {
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  await send("Network.setBlockedURLs", { urls: ["*fonts.googleapis.com*", "*fonts.gstatic.com*"] });
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: base });
  await until("Boolean(document.querySelector('.map-pin'))", "initial load");
  await evaluate("localStorage.clear();location.reload()");
  await until("Boolean(document.querySelector('.map-pin'))&&document.querySelector('.coin-pill')?.textContent.includes('0')", "fresh guest");
  await tap(".companion-portrait");
  assert(await evaluate("document.querySelector('.companion-dialogue strong').textContent==='下一步去哪儿'&&!document.querySelector('.companion-topics')"), "map contains only next destination");
  assert(await evaluate("document.querySelector('.companion-dialogue').getBoundingClientRect().width<=300"), "compact desktop bubble");
  await screenshot("map-compact-1440.png");
  await click(".companion-close");
  await nav("Q&A", ".qa-layout");
  assert(await evaluate("document.querySelector('h1').textContent==='Q&A'&&Boolean(document.querySelector('.qa-mia-panel .mia-portrait'))&&!document.querySelector('.unit-selector')"), "dedicated Q&A page with Mia");
  await topic("认识 Mia");
  assert(await evaluate("document.querySelector('.qa-answer').textContent.includes('14岁')&&document.querySelector('.qa-answer').textContent.includes('6月28日')"), "age and birthday in Q&A");
  await screenshot("qa-profile-1440.png");
  await topic("平时喜欢什么");
  assert(await evaluate("['发夹','发圈','唱歌','棒球'].every(s=>document.querySelector('.qa-answer').textContent.includes(s))"), "interests");
  assert(await evaluate("document.querySelector('.qa-mia-panel .mia-portrait').dataset.expression==='happy'"), "Q&A expression");
  await topic("喜欢吃什么");
  assert(await evaluate("document.querySelector('.qa-answer').textContent.includes('牛奶')&&document.querySelector('.qa-answer').textContent.includes('奶油')"), "food");
  await topic("关卡怎么玩");
  assert(await evaluate("['阅读','猜词','写作','Alex'].every(s=>document.querySelector('.qa-answer').textContent.includes(s))"), "lesson rules");
  await topic("提示会影响奖励吗");
  assert(await evaluate("document.querySelector('.qa-answer').textContent.includes('不会扣金币')&&document.querySelector('.qa-answer').textContent.includes('独立完成')"), "help and reward rules");
  await topic("怎么一起学");
  for (const width of [390, 320]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: 844, deviceScaleFactor: 1, mobile: true });
    await evaluate("scrollTo(0,0);new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))");
    assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"), "no Q&A overflow " + width);
    assert(await evaluate("(()=>{const buttons=[...document.querySelectorAll('nav[aria-label=主导航] button')];return buttons.length===7&&buttons.every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;});})()"), "all seven mobile nav items visible " + width);
    await screenshot("qa-study-" + width + ".png");
    await nav("学习地图", ".town-stage");
    await tap(".companion-portrait");
    assert(await evaluate("(()=>{const r=document.querySelector('.companion-dialogue').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.height<310;})()"), "compact mobile map bubble " + width);
    await screenshot("map-compact-" + width + ".png");
    await nav("Q&A", ".qa-layout");
  }
  record("Compact map, separate Q&A with Mia, character/lesson topics, and 1440/390/320 layouts");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await nav("学习地图", ".town-stage");
  await selectUnit("freizeit", "Freizeit");
  await tap(".companion-portrait");
  assert(await evaluate("document.querySelector('.companion-dialogue p').textContent.includes('还未解锁')"), "locked-unit explanation");
  assert(await evaluate("document.querySelector('.companion-next').textContent.includes('第1单元')"), "prerequisite destination");
  await click(".companion-next");
  await until("document.querySelector('h1')?.textContent==='Kennenlernen'&&Boolean(document.querySelector('.town-stage'))", "prerequisite map");
  assert(await evaluate("!document.querySelector('.exercise-panel')&&localStorage.getItem('gfd-unit:guest')==='kennenlernen'"), "explicit start and unit preference");
  record("Locked-unit recommendation routes to an available prerequisite map");

  const registration = await fetch(base + "/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: "Persona-QA-2026!" }) });
  assert(registration.status === 201, "isolated registration");
  const account = await registration.json();
  const me = await (await fetch(base + "/api/auth/me", { headers: { Authorization: "Bearer " + account.access_token } })).json();
  execFileSync(python, ["-B", resolve("docs/seed-mia-persona-qa.py"), "user:" + me.id], { env: process.env });
  await evaluate("localStorage.setItem('token'," + JSON.stringify(account.access_token) + ");localStorage.setItem('username'," + JSON.stringify(account.username) + ");localStorage.setItem('gfd-unit:'+" + JSON.stringify(account.username) + ",'einkaufen');location.reload()");
  await until("document.querySelector('h1')?.textContent==='Einkaufen'&&document.querySelector('.coin-pill')?.textContent.includes('950')", "restored account");
  await tap('[data-chapter="restaurant"]'); await until("Boolean(document.querySelector('.scene-start-button'))", "restaurant preview");
  assert(await evaluate("document.querySelector('.dialogue-box p').textContent.includes('牛奶')"), "situational personality");
  await click(".scene-start-button"); await finish(lessons.find(m => m.id === "restaurant-conversation"));
  assert(await evaluate("document.querySelector('.completion-actions .primary-button').textContent.includes('第3单元')"), "third-unit CTA label");
  await screenshot("third-unit-completion.png");
  await click(".completion-actions .primary-button");
  await until("document.querySelector('h1')?.textContent==='Freizeit'&&Boolean(document.querySelector('.town-stage'))", "third-unit map");
  record("Unit 2 completion points to Unit 3 with correct text and navigation");
  await selectUnit("einkaufen", "Einkaufen");
  await tap('[data-chapter="clothing"]'); await until("Boolean(document.querySelector('.scene-start-button'))", "clothing preview");
  await click(".scene-start-button"); await until("Boolean(document.querySelector('.scene-task-picker'))", "clothing replay");
  await click(".scene-task-picker summary");
  await evaluate("[...document.querySelectorAll('.scene-task-list button')].find(b=>b.textContent.includes('核对小票')).click()");
  await finish(lessons.find(m => m.id === "clothing-checkout"));
  assert(await evaluate("!document.querySelector('.outfit-reward')&&document.querySelector('.completion-replay')?.textContent.includes('首次通关金币已领取')"), "no false replay outfit reward");
  assert(await evaluate("document.querySelector('.coin-pill').textContent.includes('1020')"), "replay balance unchanged");
  record("Clothing replay does not announce a new outfit or repeat coins");
  await nav("学习地图", ".town-stage");
  await selectUnit("freizeit", "Freizeit");
  await tap('[data-chapter="baseball"]'); await until("Boolean(document.querySelector('.scene-start-button'))", "baseball preview");
  await click(".scene-start-button"); await until("Boolean(document.querySelector('#german-answer'))", "account draft");
  await setValue("#german-answer", "Private account draft");
  await click('button[title="退出登录"]');
  await until("document.querySelector('h1')?.textContent==='Kennenlernen'&&Boolean(document.querySelector('.map-pin'))", "guest after logout");
  assert(await evaluate("!document.querySelector('#german-answer')&&document.querySelector('.coin-pill').textContent.includes('0')"), "no account draft/progress in guest");
  record("Logout clears previous account scene, draft, balance and unit state");

  // Hold a real account bootstrap response, switch to guest, then release it.
  await click('a[href="/login"]');
  await until("Boolean(document.querySelector('#account-username'))", "login form");
  await setValue("#account-username", account.username); await setValue("#account-password", "Persona-QA-2026!");
  socket.addEventListener("message", onPaused);
  await send("Fetch.enable", { patterns: [{ urlPattern: "*/api/learning/bootstrap", requestStage: "Response" }] });
  capture = true;
  await click(".auth-card form .primary-button");
  const deadline = Date.now() + 15000;
  while (!held && Date.now() < deadline) await new Promise(done => setTimeout(done, 100));
  assert(held, "account bootstrap response held");
  await until("Boolean(document.querySelector('button[title=\"退出登录\"]'))", "logged in header before bootstrap");
  await click('button[title="退出登录"]');
  await until("Boolean(document.querySelector('.map-pin'))&&document.querySelector('.coin-pill').textContent.includes('0')", "guest bootstrap arrived");
  await send("Fetch.continueRequest", { requestId: held }); held = null;
  await send("Fetch.disable"); socket.removeEventListener("message", onPaused);
  await evaluate("new Promise(done=>setTimeout(done,500))");
  assert(await evaluate("document.querySelector('h1').textContent==='Kennenlernen'&&document.querySelector('.coin-pill').textContent.includes('0')&&!document.querySelector('button[title=\"退出登录\"]')"), "late account response discarded");
  record("Late bootstrap response cannot overwrite guest state after logout");

  await click('a[href="/login"]'); await until("Boolean(document.querySelector('#account-username'))", "login again");
  await setValue("#account-username", account.username); await setValue("#account-password", "Persona-QA-2026!");
  await click(".auth-card form .primary-button");
  await until("document.querySelector('h1')?.textContent==='Freizeit'&&document.querySelector('.coin-pill')?.textContent.includes('1020')", "own preference and progress restored");
  await nav("背包", ".outfit-card");
  assert(await evaluate("Boolean(document.querySelector('[data-outfit=\"pink-gingham\"]'))"), "own outfit inventory");
  await click('button[title="退出登录"]');
  await until("Boolean(document.querySelector('.map-pin'))", "guest reset");
  await click('a[href="/login"]'); await until("Boolean(document.querySelector('.auth-switch a'))", "register link");
  await click('.auth-switch a'); await until("Boolean(document.querySelector('#account-confirmation'))", "register form");
  await setValue("#account-password", "Persona-QA-new!"); await setValue("#account-confirmation", "Persona-QA-new!");
  await click(".auth-card form .primary-button");
  await until("Boolean(document.querySelector('.welcome-card'))", "registration username welcome remains");
  assert(await evaluate("Boolean(document.querySelector('.generated-username strong').textContent)"), "generated username visible");
  await click(".welcome-continue");
  await until("document.querySelector('h1')?.textContent==='Kennenlernen'&&Boolean(document.querySelector('.map-pin'))", "new account default");
  assert(await evaluate("document.querySelector('.coin-pill').textContent.includes('0')"), "new account no old balance");
  record("Login restores own unit/inventory; new registration keeps welcome and starts clean");

  assert(errors.length === 0, "browser errors: " + errors.join(","));
  const report = { passed: true, checks, runtimeErrors: errors };
  await writeFile(resolve(process.env.GFD_QA_ARTIFACT_DIR, "report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  await screenshot("failure.png"); throw error;
} finally {
  socket.close();
}
