// Full Unit 4 flow against isolated DATA_DIR; use headless Chrome CDP.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { writeFile } from "node:fs/promises";
import { send,evaluate,until,click,tap,screenshot,assert,errors,base,socket } from "./qa-cdp.mjs";
const owner=crypto.randomUUID(), python=resolve("backend/venv/Scripts/python.exe");
execFileSync(python,["-B",resolve("docs/seed-unit4-qa.py"),owner],{env:process.env});
const lessons=JSON.parse(execFileSync(python,["-B",resolve("docs/export-qa-lessons.py")],{env:{...process.env,GFD_QA_UNIT:"schulzeit"},encoding:"utf8"}));
const api=(path,body)=>evaluate("(async()=>{const r=await fetch("+JSON.stringify(path)+",{method:"+JSON.stringify(body?"POST":"GET")+",headers:{'Content-Type':'application/json','X-Learner-ID':localStorage.getItem('gfd-learner')},"+(body?"body:JSON.stringify("+JSON.stringify(body)+"),":"")+"});return {status:r.status,data:await r.json()};})()");
const setAnswer=answer=>evaluate("(()=>{const input=document.querySelector('#german-answer');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(input,"+JSON.stringify(answer)+");input.dispatchEvent(new Event('input',{bubbles:true}));})()");
const select=async(id,title)=>{await evaluate("(()=>{const s=document.querySelector('.unit-selector select');s.value="+JSON.stringify(id)+";s.dispatchEvent(new Event('change',{bubbles:true}));})()");await until("document.querySelector('h1')?.innerText==="+JSON.stringify(title),"unit "+id);};
const nav=async(label,selector)=>{await click('button[aria-label="'+label+'"]');await until("Boolean(document.querySelector("+JSON.stringify(selector)+"))",label);};
const readStory=async(name)=>{
 await until("Boolean(document.querySelector('.school-story'))","story "+name);
 assert(await evaluate("!document.querySelector('.exercise-panel')"),"story before exercise");
 assert(await evaluate("document.querySelectorAll('.story-portraits .mia-portrait').length===2"),"two characters");
 await screenshot(name+"-story.png");
 for(let i=0;i<5;i++){
  if(!await evaluate("Boolean(document.querySelector('.school-story'))"))break;
  await click(".story-next");
  await until("!document.querySelector('.story-next')||!document.querySelector('.story-next').disabled","story ready");
  await new Promise(done=>setTimeout(done,150));
 }
 await until("Boolean(document.querySelector('.exercise-panel'))","exercise after story");
};
try {
 await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
 await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send("Page.navigate",{url:base});
 await until("Boolean(document.querySelector('.map-pin'))","loaded");
 await evaluate("localStorage.clear();localStorage.setItem('gfd-learner',crypto.randomUUID());localStorage.setItem('gfd-unit:guest','schulzeit');location.reload()");
 await until("document.querySelector('h1')?.innerText==='Schulzeit'&&parseInt(document.querySelector('.coin-pill')?.innerText)===0","new account");
 assert((await api("/api/companions/select",{companion_id:"sirin"})).status===403,"locked Sirin protected");
 await tap('[data-chapter="classroom"]');await until("Boolean(document.querySelector('.scene-start-button'))","locked preview");
 assert(await evaluate("document.querySelector('.scene-start-button').disabled"),"previous units required");
 await evaluate("localStorage.clear();localStorage.setItem('gfd-learner',"+JSON.stringify(owner)+");localStorage.setItem('gfd-unit:guest','schulzeit');location.reload()");
 await until("document.querySelector('h1')?.innerText==='Schulzeit'&&document.querySelector('.coin-pill')?.innerText.includes('1560')","prior progress");
 assert((await api("/api/flashcards")).data.cards.length===0,"initial card deck empty");
 // Preserve Mia's equipped costume throughout companion switching.
 for(const path of ["purchase","equip"])assert((await api("/api/wardrobe/"+path,{outfit_id:"baseball-uniform"})).status===200,"Mia outfit ready");
 await send("Page.reload");await until("document.querySelector('.map-companion .mia-portrait')?.dataset.outfit==='baseball-uniform'","Mia outfit retained");
 for(const [width,height] of [[1440,1000],[1920,1080],[2560,1080],[390,844],[320,844]]){
  await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:width<650});
  await evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))");
  const layout=await evaluate("(()=>{const v=document.querySelector('.town-stage').getBoundingClientRect(),w=document.querySelector('.map-world').getBoundingClientRect(),pins=[...document.querySelectorAll('.map-pin')].map(b=>{const r=b.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};});return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,fill:w.left<=v.left+1&&w.right>=v.right-1&&w.top<=v.top+1&&w.bottom>=v.bottom-1,pins,valid:pins.every((a,i)=>a.left>=v.left&&a.right<=v.right&&a.top>=v.top&&a.bottom<=v.bottom&&!pins.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))};})()");
  assert(!layout.overflow&&layout.fill&&layout.valid,"map layout "+JSON.stringify(layout));
  if([1440,390,320].includes(width))await screenshot("map-"+width+".png");
 }
 await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await tap(".companion-portrait");assert(await evaluate("document.querySelector('.companion-dialogue').innerText.includes('Sirin')"),"Sirin story invitation on map");await click(".companion-close");
 await tap('[data-chapter="classroom"]');await until("Boolean(document.querySelector('.scene-start-button'))","classroom preview");
 assert(await evaluate("!document.querySelector('.exercise-panel')&&!document.querySelector('.school-story')"),"scene first, explicit start second");
 await screenshot("classroom-scene.png");
 await tap(".scene-start-button");await readStory("intro");
 for(let m=0;m<lessons.length;m++){
  const mission=lessons[m];
  for(const [index,step] of mission.steps.entries()){
   await until("document.querySelector('.exercise-panel')?.dataset.step==="+JSON.stringify(step.id),"step "+mission.id+"/"+step.id);
   if(m===0&&index===0)await screenshot("reading.png");
   if(m===8&&index===2){
    await setAnswer(step.answer.replace(" Passt das?",""));await click(".exercise-bottom > .primary-button");
    await until("Boolean(document.querySelector('.writing-feedback'))&&!document.querySelector('.exercise-bottom > .primary-button').disabled","incomplete invitation feedback");
    assert(await evaluate("!document.querySelector('.answer-continue')"),"missing content cannot pass");
    await screenshot("writing-feedback.png");
   }
   await setAnswer(step.answer);await until("!document.querySelector('.exercise-bottom > .primary-button').disabled","ready");
   await click(".exercise-bottom > .primary-button");await until("Boolean(document.querySelector('.answer-feedback.correct'))","correct "+mission.id+"/"+step.id);
   if(m===0&&index===0)assert(await evaluate("getComputedStyle(document.querySelector('.answer-continue')).backgroundColor==='rgb(22, 134, 75)'"),"success green");
   if(step.card_id){
    assert((await api("/api/flashcards")).data.cards.every(c=>c.id!==step.card_id),"guess does not auto-collect");
    await click(".collect-word-button");await until("document.querySelector('.collect-word-button')?.innerText.includes('已加入')","explicit card collection");
   }
   if(m===3&&index===0)await screenshot("vocabulary.png");
   await click(".answer-continue");
  }
  await until("Boolean(document.querySelector('.completion'))","completed "+mission.id);
  if(m<8)assert(!(await api("/api/companions")).data.sirin_unlocked,"Sirin not unlocked early "+mission.id);
  if(m<lessons.length-1){
   await click(".completion-actions .primary-button");
   if(lessons[m+1].chapter!==mission.chapter){
    await until("Boolean(document.querySelector('.town-stage'))","next map");
    await tap('[data-chapter="'+lessons[m+1].chapter+'"]');await until("Boolean(document.querySelector('.scene-start-button'))","scene preview");
    await screenshot(lessons[m+1].chapter+"-scene.png");
    await tap(".scene-start-button");await readStory(lessons[m+1].chapter);
   }
  }
  console.log("Completed",mission.id);
 }
 await until("Boolean(document.querySelector('.sirin-reward'))","Sirin unlock notice");
 await screenshot("sirin-unlocked.png");
 const progress=(await api("/api/learning/progress")).data;
 assert(progress.completed.length===36&&progress.wallet.balance===1620&&progress.wallet.total_earned===2100,"all progress and 540 new coins");
 const companions=(await api("/api/companions")).data;
 assert(companions.sirin_unlocked&&companions.selected==="mia"&&companions.stories_seen.length===3,"unlock does not automatically replace Mia");
 assert((await api("/api/flashcards")).data.cards.length===9,"only opted-in guessed words collected");
 await nav("背包",".companion-options");
 await tap('[data-companion="sirin"] button');
 await until("document.querySelector('[data-companion=\"sirin\"] button')?.innerText==='当前伙伴'","Sirin selected");
 await screenshot("companions.png");
 await nav("学习地图",".town-stage");
 assert(await evaluate("document.querySelector('.map-companion .mia-portrait').dataset.character==='sirin'"),"Sirin on map");
 await nav("单词卡",".word-card");
 assert(await evaluate("document.querySelector('.flashcard-mia .mia-portrait').dataset.character==='sirin'"),"Sirin on flashcards");
 await screenshot("sirin-flashcards.png");
 await nav("Q&A",".qa-answer");
 assert(await evaluate("document.querySelector('.qa-speaker').innerText==='Sirin'"),"Sirin help identity");
 await nav("学习地图",".town-stage"); await select("kennenlernen","Kennenlernen");
 assert(await evaluate("document.querySelector('.adventure-app').dataset.theme==='green'"),"old theme");
 await tap('[data-chapter="bakery"]');await until("Boolean(document.querySelector('.scene-start-button'))","old scene");
 await tap(".scene-start-button");await until("Boolean(document.querySelector('.exercise-panel'))","old lesson");
 assert(await evaluate("document.querySelector('.dialogue-box > strong').innerText==='Sirin'&&document.querySelector('.lesson-mia .mia-portrait').dataset.character==='sirin'"),"Sirin in old lessons");
 await nav("学习地图",".town-stage");await select("schulzeit","Schulzeit");
 await send("Page.reload");
 await until("document.querySelector('.map-companion .mia-portrait')?.dataset.character==='sirin'","companion persisted");
 const wardrobe=(await api("/api/wardrobe")).data;
 assert(wardrobe.equipped==="baseball-uniform","Mia outfit preserved after Sirin selected");
 await nav("背包",".companion-options");await tap('[data-companion="mia"] button');
 await until("document.querySelector('[data-companion=\"mia\"] button')?.innerText==='当前伙伴'","Mia selection saved");
 await nav("学习地图",".town-stage");
 assert(await evaluate("document.querySelector('.map-companion .mia-portrait').dataset.outfit==='baseball-uniform'"),"switching back restores Mia outfit");
 await tap('[data-chapter="classroom"]');await until("Boolean(document.querySelector('.scene-start-button'))","revisit");
 await tap(".scene-start-button");await until("Boolean(document.querySelector('.exercise-panel'))","intro not repeated after acknowledgement");
 assert(await evaluate("!document.querySelector('.school-story')"),"story persisted");
 const history=(await api("/api/learning/history?limit=100")).data;
 assert(history.items.some(item=>item.unit_id==="schulzeit"&&item.answer===lessons.at(-1).steps.at(-1).answer),"raw answers saved");
 assert(errors.length===0,"runtime errors "+errors.join(","));
 const report={passed:true,lessons:9,steps:27,newCoins:540,companion:"Sirin",collectedCards:9,checks:["five map widths","two-click scene entry","introduction before exercises","three short stories","all exercises","success green","voluntary card collection","unlock after all music lessons","companion/account persistence","Mia outfit preservation","Sirin map/lesson/cards/help","raw answers saved"]};
 await writeFile(resolve(process.env.GFD_QA_ARTIFACT_DIR,"report.json"),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
}catch(error){await screenshot("failure.png");throw error;}finally{socket.close();}
