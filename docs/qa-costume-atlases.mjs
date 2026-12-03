// Render the current production atlas styles without changing their PNG files.
import { resolve } from "node:path";
import { MIA_EXPRESSIONS, miaSpriteStyle } from "../frontend/src/components/miaAppearance.js";
import { BLUETENFEST_APPEARANCE } from "../frontend/src/components/bluetenfestAppearance.js";
import { sirinSpriteStyle, sirinLabel } from "../frontend/src/components/sirinAppearance.js";
import { send,evaluate,until,screenshot,assert,base,socket } from "./qa-cdp.mjs";
const variants=[
 {id:"bluetenfest",title:"Mia · 花间茶会 · Blütenfest · 720 金币",background:"#eee8df",card:"#fffcf6",
  file:resolve("artifacts/qa/bluetenfest/bluetenfest-expressions.png"),style:name=>miaSpriteStyle(name,"bluetenfest"),label:name=>BLUETENFEST_APPEARANCE.labels[name]},
 {id:"sirin-blue-cardigan",title:"Sirin · 蓝色开衫 · 240 金币",background:"#eee8f5",card:"#f8f6fb",
  file:resolve("artifacts/qa/sirin-wardrobe/sirin-blue-cardigan-expressions.png"),style:name=>sirinSpriteStyle(name,"sirin-blue-cardigan"),label:sirinLabel},
];
try {
 await send("Page.enable");await send("Runtime.enable");
 await send("Emulation.setDeviceMetricsOverride",{width:1340,height:750,deviceScaleFactor:1,mobile:false});
 await send("Page.navigate",{url:base});
 await until("Boolean(document.querySelector('.mia-sprite'))","production CSS loaded");
 for(const variant of variants){
  const frames=Object.keys(MIA_EXPRESSIONS).map(name=>({name,label:variant.label(name),style:variant.style(name)}));
  await evaluate("(()=>{document.body.innerHTML='<main class=\"adventure-app\" style=\"padding:20px;background:"+variant.background+"\"><h1 id=\"heading\" style=\"font-size:24px;margin:0 0 16px\"></h1><div id=\"frames\" style=\"display:grid;grid-template-columns:repeat(6,1fr);gap:16px\"></div></main>';document.querySelector('#heading').textContent="+JSON.stringify(variant.title)+";for(const f of "+JSON.stringify(frames)+"){const card=document.createElement('div');card.style='display:grid;justify-items:center;background:"+variant.card+";border-radius:12px;padding:8px';const portrait=document.createElement('div');portrait.className='mia-portrait';portrait.style.width='175px';const sprite=document.createElement('div');sprite.className='mia-sprite';Object.assign(sprite.style,f.style);portrait.append(sprite);card.append(portrait);const label=document.createElement('span');label.textContent=f.label;label.style='font-size:13px';card.append(label);document.querySelector('#frames').append(card);}})()");
  assert(await evaluate("document.querySelectorAll('.mia-sprite').length===12&&[...document.querySelectorAll('.mia-sprite')].every(e=>getComputedStyle(e).backgroundImage!=='none')"),"12 configured frames");
  await screenshot(variant.file);
  console.log("Reviewed",variant.id);
 }
}finally{socket.close();}
