// Production asset smoke check. Use an isolated backend DATA_DIR and Chrome CDP.
import { readFile, readdir, writeFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { resolve, relative } from "node:path";
import { send, evaluate, until, click, screenshot, assert, errors, base, socket } from "./qa-cdp.mjs";
const root = resolve("frontend/public/assets");
const output = resolve(process.env.GFD_QA_ARTIFACT_DIR || "artifacts/qa/assets");
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
async function files(dir) {
  const entries = await readdir(dir, {withFileTypes:true});
  return (await Promise.all(entries.map(e=>e.isDirectory()?files(resolve(dir,e.name)):[resolve(dir,e.name)]))).flat();
}
const report = {passed:false, assets:[], maps:[], scenes:[], auth:[]};
try {
  const manifest = JSON.parse(await readFile("docs/asset-reorganization.json","utf8"));
  for (const entry of [...manifest.moved,...manifest.archived]) {
    assert(digest(await readFile(entry.to))===entry.sha256,"unchanged bytes: "+entry.to);
  }
  for(const path of await files(root)) {
    const url="/assets/"+relative(root,path).replaceAll("\\","/");
    const response=await fetch(base+url);
    assert(response.ok&&response.headers.get("content-type").includes("image/png"),"PNG response: "+url);
    const bytes=Buffer.from(await response.arrayBuffer());
    assert(digest(bytes)===digest(await readFile(path)),"served bytes: "+url);
    report.assets.push(url);
  }
  assert(report.assets.length===25,"25 public images");
  const response=await fetch(base+"/api/learning/bootstrap",{headers:{"X-Learner-ID":randomUUID()}});
  assert(response.ok,"bootstrap");
  const catalog=await response.json();
  assert(catalog.units.length===4&&catalog.chapters.length===12,"four units / twelve scenes");
  for (const url of [...catalog.units.map(u=>u.map_image),...catalog.chapters.map(c=>c.image)]) {
    assert(report.assets.includes(url),"catalog uses a current asset: "+url);
  }
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await send("Page.navigate",{url:base});
  await until("Boolean(document.querySelector('.map-pin'))","map");
  await evaluate("localStorage.setItem('gfd-motion','off')");
  for(const unit of catalog.units) {
    await evaluate("(()=>{const s=document.querySelector('.unit-selector select');s.value="+JSON.stringify(unit.id)+";s.dispatchEvent(new Event('change',{bubbles:true}));})()");
    await until("document.querySelector('.map-world')?.style.backgroundImage.includes("+JSON.stringify(unit.map_image)+")","unit map "+unit.id);
    report.maps.push(unit.id);
    for(const scene of catalog.chapters.filter(c=>c.unit_id===unit.id)) {
      await until("Boolean(document.querySelector('[data-chapter=\""+scene.id+"\"]'))","pin ready "+scene.id);
      await click('[data-chapter="'+scene.id+'"]');
      await until("Boolean(document.querySelector('.scene-start-button'))","scene preview "+scene.id);
      assert(await evaluate("document.querySelector('.scene-art')?.style.backgroundImage.includes("+JSON.stringify(scene.image)+")"),"scene background "+scene.id);
      report.scenes.push(scene.id);
      await click('button[aria-label="学习地图"]');
      await until("Boolean(document.querySelector('.map-pin'))","back to map");
    }
  }
  const decoded=await evaluate("(async()=>{const paths="+JSON.stringify(report.assets)+";for(const src of paths){const img=new Image();img.src=src;await img.decode();if(!img.naturalWidth)throw Error(src);}return paths.length;})()");
  assert(decoded===25,"browser decoded all 25 images");
  await screenshot("map-desktop.png");
  await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await until("document.documentElement.scrollWidth<=innerWidth","mobile width");
  await screenshot("map-mobile.png");
  const logo=await readFile("frontend/src/assets/branding/logo.png");
  for(const route of ["/login","/register"]) {
    await send("Page.navigate",{url:base+route});
    await until("Boolean(document.querySelector('.auth-world img.project-logo'))","auth logo");
    const state=await evaluate("(()=>{const img=document.querySelector('img.project-logo');return {logo:img.src,favicon:document.querySelector('link[rel=icon]').href,background:getComputedStyle(document.querySelector('.auth-world')).backgroundImage,loaded:img.complete&&img.naturalWidth>0};})()");
    assert(state.loaded&&state.logo===state.favicon,"page logo and favicon share source");
    assert(state.background.includes(catalog.units[0].map_image),"auth background");
    const res=await fetch(state.favicon);
    assert(res.ok&&digest(Buffer.from(await res.arrayBuffer()))===digest(logo),"original logo bytes");
    report.auth.push(route);
  }
  assert(errors.length===0,"no browser exceptions: "+errors.join("; "));
  report.passed=true;
  await writeFile(resolve(output,"report.json"),JSON.stringify(report,null,2));
  console.log(JSON.stringify({passed:true,publicImages:report.assets.length,maps:report.maps.length,scenes:report.scenes.length,auth:report.auth.length}));
} finally { socket.close(); }
