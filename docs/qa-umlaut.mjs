// Controlled-textarea insertion regression. Use an isolated DATA_DIR.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { writeFile } from "node:fs/promises";
import { send,evaluate,until,click,tap,assert,errors,base,socket } from "./qa-cdp.mjs";
const owner=crypto.randomUUID();
execFileSync(resolve("backend/venv/Scripts/python.exe"),["-B",resolve("docs/seed-unit2-qa.py"),owner],{env:process.env});
const setText=(value,start=value.length,end=start)=>evaluate("(()=>{const t=document.querySelector('#german-answer');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(t,"+JSON.stringify(value)+");t.dispatchEvent(new Event('input',{bubbles:true}));t.focus();t.setSelectionRange("+start+","+end+");})()");
const check=async(value,caret)=>{ const ok=await evaluate("(()=>{const t=document.querySelector('#german-answer');return t.value==="+JSON.stringify(value)+"&&t.selectionStart==="+caret+"&&t.selectionEnd==="+caret+"&&document.activeElement===t})()" );if(!ok)console.log(await evaluate("(()=>{const t=document.querySelector('#german-answer');return {value:t.value,start:t.selectionStart,end:t.selectionEnd,active:document.activeElement?.outerHTML}})()"));assert(ok,"text and caret: "+value);};
try {
 await send("Page.enable");await send("Runtime.enable");
 await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send("Page.navigate",{url:base});
 await until("Boolean(document.querySelector('.map-pin'))","loaded");
 await evaluate("localStorage.clear();localStorage.setItem('gfd-learner',"+JSON.stringify(owner)+");location.reload()");
 await until("document.querySelector('.coin-pill')?.innerText.includes('480')","isolated learner");
 await tap('[data-chapter="school"]');await until("Boolean(document.querySelector('.scene-start-button'))","writing scene");
 await tap(".scene-start-button");await until("document.querySelector('.exercise-panel')?.dataset.step==='greeting'","writing ready");
 await setText("Grn",2);await tap(".umlaut-keys button:nth-child(3)");await check("Grün",3);
 await setText("Schoen",3,5);await tap(".umlaut-keys button:nth-child(2)");await check("Schön",4);
 await setText("Hallo Mia.",5);
 for(const index of [1,2,3,4])await tap(".umlaut-keys button:nth-child("+index+")");
 await check("Halloäöüß Mia.",9);
 await setText("Hallo",0);await tap(".umlaut-keys button:nth-child(4)");await check("ßHallo",1);
 await setText("ä",0,1);await tap(".umlaut-keys button:nth-child(1)");await check("ä",1);
 // Keyboard users can tab from the textarea and activate the letter.
 await setText("Grn",2);
 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});
 await until("document.activeElement===document.querySelector('.umlaut-keys button')","letter focused with Tab");
 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,text:"\r"});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
 await check("Grän",3);
 const limit=await evaluate("document.querySelector('#german-answer').maxLength");
 await setText("x".repeat(limit),0);await tap(".umlaut-keys button:nth-child(1)");
 assert(await evaluate("document.querySelector('#german-answer').value===" + JSON.stringify("x".repeat(limit))),"length limit respected");
 await setText("Guten Morgen!");await click(".exercise-bottom > .primary-button");
 await until("Boolean(document.querySelector('.answer-feedback.correct'))","greeting submitted");
 assert(await evaluate("[...document.querySelectorAll('.umlaut-keys button')].every(b=>b.disabled)"),"disabled after accepted answer");
 await click(".answer-continue");await until("document.querySelector('.exercise-panel')?.dataset.step==='name'","next writing task");
 await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await setText("Ich heisse Alex.",7,9);await tap(".umlaut-keys button:nth-child(4)");await check("Ich heiße Alex.",8);
 await click(".exercise-bottom > .primary-button");await until("Boolean(document.querySelector('.answer-feedback.correct'))","React state submits inserted letter");
 assert(errors.length===0,"no runtime errors");
 const report={passed:true,checks:["middle insertion","replace selection","all four letters consecutively","beginning insertion","unchanged replacement caret","keyboard Tab and Enter","maxLength","accepted answer disables editing","mobile selection replacement","edited value submitted correctly"]};
 await writeFile(resolve(process.env.GFD_QA_ARTIFACT_DIR,"report.json"),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
}finally{socket.close();}
