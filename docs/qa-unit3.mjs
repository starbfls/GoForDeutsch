// Use an isolated DATA_DIR and GFD_QA_ARTIFACT_DIR=artifacts/qa/unit3.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { send,evaluate,until,click,tap,screenshot,assert,errors,base,socket } from "./qa-cdp.mjs";
const owner=crypto.randomUUID(), python=resolve("backend/venv/Scripts/python.exe");
execFileSync(python,["-B",resolve("docs/seed-unit3-qa.py"),owner],{env:process.env});
const lessons=JSON.parse(execFileSync(python,["-B",resolve("docs/export-qa-lessons.py")],{env:{...process.env,GFD_QA_UNIT:"freizeit"},encoding:"utf8"}));
const nav=async(label,selector)=>{await click('button[aria-label="'+label+'"]');await until("Boolean(document.querySelector("+JSON.stringify(selector)+"))",label);};
const setAnswer=answer=>evaluate("(()=>{const input=document.querySelector('#german-answer');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(input,"+JSON.stringify(answer)+");input.dispatchEvent(new Event('input',{bubbles:true}));})()");
const api=path=>evaluate("fetch("+JSON.stringify(path)+",{headers:{'X-Learner-ID':localStorage.getItem('gfd-learner')}}).then(r=>r.json())");
const select=async(id,title)=>{await evaluate("(()=>{const s=document.querySelector('.unit-selector select');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,"+JSON.stringify(id)+");s.dispatchEvent(new Event('change',{bubbles:true}));})()");await until("document.querySelector('h1')?.innerText==="+JSON.stringify(title),"unit "+id);};
try {
 await send("Page.enable");await send("Runtime.enable");await send("Network.enable");
 await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send("Page.navigate",{url:base});
 await until("Boolean(document.querySelector('.map-pin'))","initial load");
 await evaluate("localStorage.clear();localStorage.setItem('gfd-learner',crypto.randomUUID());location.reload()");
 await until("parseInt(document.querySelector('.coin-pill')?.innerText)===0&&Boolean(document.querySelector('.map-pin'))","fresh locked account");
 // A fresh account can preview Unit 3, but cannot start it.
 await select("freizeit","Freizeit");await tap('[data-chapter="baseball"]');
 await until("Boolean(document.querySelector('.scene-start-button'))","locked preview");
 assert(await evaluate("document.querySelector('.scene-start-button').disabled&&!document.querySelector('.exercise-panel')"),"prior units required");
 await evaluate("localStorage.clear();localStorage.setItem('gfd-learner',"+JSON.stringify(owner)+");localStorage.setItem('gfd-unit:guest','freizeit');location.reload()");
 await until("document.querySelector('h1')?.innerText==='Freizeit'&&document.querySelector('.coin-pill')?.innerText.includes('1020')","seeded previous units");
 assert((await api("/api/flashcards")).cards.length===0,"personal deck starts empty despite authored word catalog");
 // Buy the existing optional baseball costume; Unit 3 never grants it automatically.
 await evaluate("(async()=>{const headers={'Content-Type':'application/json','X-Learner-ID':localStorage.getItem('gfd-learner')};for(const path of ['purchase','equip']){const r=await fetch('/api/wardrobe/'+path,{method:'POST',headers,body:JSON.stringify({outfit_id:'baseball-uniform'})});if(!r.ok)throw new Error(r.status);}})()");
 await send("Page.reload");
 await until("document.querySelector('.map-companion .mia-portrait')?.dataset.outfit==='baseball-uniform'","selected costume retained");
 assert(await evaluate("document.querySelector('.adventure-app').dataset.theme==='orange'"),"orange theme");
 await tap(".companion-portrait");
 assert(await evaluate("document.querySelector('.companion-dialogue').innerText.includes('Freizeit')"),"unit-specific Mia greeting");
 await click(".companion-close");
 for(const [width,height] of [[1440,1000],[1920,1080],[2560,1080],[390,844],[320,844]]){
  await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:width<650});
  await evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))");
  assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"),"no overflow "+width);
  assert(await evaluate("(()=>{const v=document.querySelector('.town-stage').getBoundingClientRect(),w=document.querySelector('.map-world').getBoundingClientRect(),pins=[...document.querySelectorAll('.map-pin')].map(b=>b.getBoundingClientRect());return w.left<=v.left+1&&w.right>=v.right-1&&w.top<=v.top+1&&w.bottom>=v.bottom-1&&pins.every((a,i)=>a.left>=v.left&&a.right<=v.right&&a.top>=v.top&&a.bottom<=v.bottom&&!pins.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top));})()"),"map fills viewport, pins visible and separate "+width);
  await screenshot("map-"+width+".png");
 }
 await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 const scale=await evaluate("Number(document.querySelector('.map-world').dataset.cameraScale)");
 await tap('[data-chapter="baseball"]');
 await until("document.querySelector('.town-stage')?.dataset.focused==='baseball'","zoom started");
 assert(await evaluate("Number(document.querySelector('.map-world').dataset.cameraScale)>"+scale),"zoom magnifies map");
 await until("Boolean(document.querySelector('.scene-start-button'))","baseball preview");
 assert(await evaluate("!document.querySelector('.exercise-panel')"),"first click does not start exercise");
 await screenshot("baseball-scene.png");await tap(".scene-start-button");
 for(let m=0;m<lessons.length;m++){
  const mission=lessons[m];
  for(const [index,step] of mission.steps.entries()){
   await until("document.querySelector('.exercise-panel')?.dataset.step==="+JSON.stringify(step.id),"step "+mission.id+"/"+step.id);
   if(m===0&&index===0)await screenshot("reading.png");
   if(m===3&&index===0){
    await setAnswer("Katze");await click(".exercise-bottom > .primary-button");
    await until("document.querySelector('.answer-feedback')?.innerText.includes('再试一次')&&!document.querySelector('.exercise-bottom > .primary-button').disabled","vocabulary retry");
    await screenshot("vocabulary-clues.png");
   }
   if(m===8&&index===2){
    await setAnswer(step.answer.replace(" Passt das?",""));await click(".exercise-bottom > .primary-button");
    await until("Boolean(document.querySelector('.writing-feedback'))&&!document.querySelector('.exercise-bottom > .primary-button').disabled","writing missing confirmation");
    assert(await evaluate("document.querySelector('.writing-feedback').innerText.includes('询问对方是否方便')"),"missing content feedback");
    await screenshot("writing-feedback.png");
   }
   await setAnswer(step.answer);await until("!document.querySelector('.exercise-bottom > .primary-button').disabled","ready");
   const before=await evaluate("getComputedStyle(document.querySelector('.exercise-bottom > .primary-button')).backgroundColor");
   await click(".exercise-bottom > .primary-button");await until("Boolean(document.querySelector('.answer-feedback.correct'))","correct "+mission.id+"/"+step.id);
   await until("getComputedStyle(document.querySelector('.answer-continue')).backgroundColor!=="+JSON.stringify(before),"continue becomes green");
   if(step.card_id){await until("Boolean(document.querySelector('.collect-word-button'))","word collection offered");await click(".collect-word-button");await until("document.querySelector('.collect-word-button')?.innerText.includes('已加入')","word explicitly collected");}
   await click(".answer-continue");
  }
  await until("Boolean(document.querySelector('.completion'))","completed "+mission.id);
  if(await evaluate("Boolean(document.querySelector('.word-collection [data-select-all]'))")){
   await click(".word-collection [data-select-all]");await click(".collect-selected-button");await until("!document.querySelector('.word-collection [data-select-all]')","selected cards collected");
  }
  if(m<lessons.length-1){
   await click(".completion-actions .primary-button");
   if(lessons[m+1].chapter!==mission.chapter){
    await until("Boolean(document.querySelector('.town-stage'))","next map");
    await tap('[data-chapter="'+lessons[m+1].chapter+'"]');await until("Boolean(document.querySelector('.scene-start-button'))","next scene");
    assert(await evaluate("!document.querySelector('.exercise-panel')"),"next scene waits explicit start");
    await screenshot(lessons[m+1].chapter+"-scene.png");await tap(".scene-start-button");
   }
  }
  console.log("Completed",mission.id);
 }
 const progress=await api("/api/learning/progress");
 assert(progress.completed.length===27&&progress.wallet.balance===1080&&progress.wallet.total_earned===1560,"all progress and 540 new coins");
 const cards=(await api("/api/flashcards")).cards;
 const expected=new Set(lessons.flatMap(m=>m.card_ids));
 assert(cards.length===expected.size&&cards.every(c=>expected.has(c.id)),"only explicitly selected cards, shared IDs deduplicated");
 const history=await api("/api/learning/history?limit=100");
 assert(history.items.some(item=>item.unit_id==="freizeit"&&item.chapter_id==="tabletennis"&&item.answer===lessons.at(-1).steps.at(-1).answer),"raw writing and unit history saved");
 await nav("单词卡",".word-card");await screenshot("flashcards.png");
 await nav("学习地图",".town-stage");await select("kennenlernen","Kennenlernen");
 assert(await evaluate("document.querySelector('.adventure-app').dataset.theme==='green'"),"first theme preserved");
 await select("einkaufen","Einkaufen");assert(await evaluate("document.querySelector('.adventure-app').dataset.theme==='blue'"),"second theme preserved");
 await select("freizeit","Freizeit");await send("Page.reload");
 await until("document.querySelector('h1')?.innerText==='Freizeit'","unit preference persisted");
 const persisted=await api("/api/learning/progress");assert(persisted.wallet.balance===1080&&persisted.completed.length===27,"progress persisted");
 assert(errors.length===0,"runtime errors "+errors.join(","));
 console.log(JSON.stringify({passed:true,lessons:9,steps:27,newCoins:540,collectedCards:cards.length,checks:["five map widths","theme","Mia dialogue and outfit","unit boundary","zoom and two-click entry","all exercises","success green","word collection","writing checklist","history","previous units preserved","reload persistence"]},null,2));
}catch(error){await screenshot("failure.png");throw error;}finally{socket.close();}
