// Sirin atlas, blink and mobile first-lesson introduction; isolated QA only.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { MIA_EXPRESSIONS } from "../frontend/src/components/miaAppearance.js";
import { sirinSpriteStyle, sirinLabel } from "../frontend/src/components/sirinAppearance.js";
import { send,evaluate,until,click,tap,screenshot,assert,base,socket } from "./qa-cdp.mjs";
const owner=crypto.randomUUID();
execFileSync(resolve("backend/venv/Scripts/python.exe"),["-B",resolve("docs/seed-unit4-qa.py"),owner],{env:process.env});
try {
 await send("Page.enable");await send("Runtime.enable");
 await send("Emulation.setDeviceMetricsOverride",{width:320,height:844,deviceScaleFactor:1,mobile:true});
 await send("Page.navigate",{url:base});
 await until("Boolean(document.querySelector('.map-pin'))","loaded");
 await evaluate("localStorage.clear();localStorage.setItem('gfd-learner',"+JSON.stringify(owner)+");localStorage.setItem('gfd-unit:guest','schulzeit');location.reload()");
 await until("document.querySelector('h1')?.innerText==='Schulzeit'&&document.querySelector('.coin-pill')?.innerText.includes('1560')","seeded");
 await tap('button[aria-label="练习"]');
 await until("Boolean(document.querySelector('.mission-card'))","mission list");
 await tap(".mission-card");
 await until("Boolean(document.querySelector('.school-story'))","direct start gates on story");
 assert(await evaluate("!document.querySelector('.exercise-panel')"),"no question before intro");
 await evaluate("document.querySelector('.story-next').scrollIntoView({block:'end'});window.scrollBy(0,100)");
 assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"),"mobile story no overflow");
 await screenshot("intro-story-320.png");
 // Check the real rendered NPC's default/blink silhouette without editing the bitmap.
 const alignment=await evaluate("(async()=>{const image=new Image();image.src='/assets/characters/sirin/default.png';await image.decode();const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);const a=ctx.getImageData(0,0,c.width,c.height).data,cw=c.width/4,results=[];for(let shift=-20;shift<=20;shift++){let sum=0;for(let y=230;y<390;y++)for(let x=45;x<270;x++){const left=a[(y*c.width+x)*4+3],right=a[(y*c.width+Math.floor(cw+x-shift))*4+3];sum+=Math.abs(left-right);}results.push({shift,error:sum});}return results.sort((a,b)=>a.error-b.error)[0];})()");
 console.log("Read-only blink torso alignment:",alignment);
 // Advance to Sirin's turn, then verify the same hook's randomized blink on the idle portrait.
 await click(".story-next");
 await until("document.querySelector('.story-message > strong')?.innerText==='Sirin'","Sirin speaks");
 // A default Sirin is visible on the first turn; return by reload, which has not acknowledged the story.
 await send("Page.reload");await until("Boolean(document.querySelector('.map-pin'))","reload");
 await tap('[data-chapter="classroom"]');await until("Boolean(document.querySelector('.scene-start-button'))","preview");await tap(".scene-start-button");
 await until("Boolean(document.querySelector('.school-story'))","intro remains unread");
 await evaluate("window.gfdSirinBlink=false;window.gfdSirinObserver=new MutationObserver(()=>{if(document.querySelector('.story-portraits [data-character=\"sirin\"]')?.dataset.blink==='closed')window.gfdSirinBlink=true;});window.gfdSirinObserver.observe(document.querySelector('.story-portraits'),{subtree:true,attributes:true,attributeFilter:['data-blink']})");
 await until("window.gfdSirinBlink","Sirin random blink");
 // Leaving while the acknowledgement is in flight must not start a hidden lesson.
 for(let index=0;index<3;index++){
  await click(".story-next");
  await until("document.querySelector('.story-title')?.innerText.includes('"+(index+2)+"/4')","story turn");
 }
 let heldStory;
 const onPaused = ({data}) => { const event=JSON.parse(data); if(event.method==="Fetch.requestPaused") heldStory=event.params.requestId; };
 socket.addEventListener("message",onPaused);
 await send("Fetch.enable",{patterns:[{urlPattern:"*/api/companions/stories",requestStage:"Response"}]});
 await click(".story-next");
 const holdDeadline=Date.now()+10000;
 while(!heldStory&&Date.now()<holdDeadline)await new Promise(done=>setTimeout(done,50));
 assert(Boolean(heldStory),"story response intercepted");
 await until("document.querySelector('.story-next')?.disabled","story acknowledgement in flight");
 await tap('button[aria-label="学习地图"]');
 await until("Boolean(document.querySelector('.town-stage'))","leave story");
 await send("Fetch.continueRequest",{requestId:heldStory});
 await send("Fetch.disable");socket.removeEventListener("message",onPaused);
 await new Promise(done=>setTimeout(done,700));
 assert(await evaluate("Boolean(document.querySelector('.town-stage'))&&!document.querySelector('.exercise-panel')"),"late story response cannot reopen lesson");
 await send("Emulation.setDeviceMetricsOverride",{width:1340,height:730,deviceScaleFactor:1,mobile:false});
 const frames=Object.keys(MIA_EXPRESSIONS).map(name=>({name,label:sirinLabel(name),style:sirinSpriteStyle(name)}));
 await evaluate("(()=>{document.body.innerHTML='<main class=\"adventure-app\" style=\"padding:20px;background:#eee8f5\"><h1 style=\"font-size:24px;margin:0 0 16px\">Sirin</h1><div id=\"frames\" style=\"display:grid;grid-template-columns:repeat(6,1fr);gap:16px\"></div></main>';for(const f of "+JSON.stringify(frames)+"){const card=document.createElement('div');card.style='display:grid;justify-items:center;background:#f8f6fb;border-radius:12px;padding:8px';const portrait=document.createElement('div');portrait.className='mia-portrait';portrait.style.width='175px';const sprite=document.createElement('div');sprite.className='mia-sprite';Object.assign(sprite.style,f.style);portrait.append(sprite);card.append(portrait);const label=document.createElement('span');label.textContent=f.name;card.append(label);document.querySelector('#frames').append(card);}})()");
 await screenshot("sirin-expressions.png");
 console.log(JSON.stringify({passed:true,checks:["direct mission intro gate","mobile story","random Sirin blink","12 production frames","late story response cannot reopen lesson"],alignment}));
} catch(error){await screenshot("sirin-visual-failure.png");throw error;}finally{socket.close();}
