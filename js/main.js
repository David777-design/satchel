// Satchel — entry point: tool grid, tool sheet, routing, universal drop, command palette.
import {$,$$,esc,fmtB,inr,sleep,store,base,toast,IC,ic,TOOLS,CATS,need,openPdf,save,saveZip,toBlob,fileToImg,dz,bindDZ,prog,setP,seg,segv,parseRanges,expand,api} from './utils.js';
import {UI} from './tools.js';
import './print.js';
import './shop.js';
import {aiLoadFile} from './study.js';

/* ---------- tool sheet & routing ---------- */
const sheet=$('#sheet');let lastFocus=null;
function openTool(id,files){const t=TOOLS.find(x=>x.id===id);if(!t)return;if(t.jump){closeTool();location.hash=t.jump.slice(1);if(files&&files[0])aiLoadFile(files[0]);return}
 lastFocus=document.activeElement;$('#sTitle').textContent=t.n;$('#sIco').innerHTML=ic(t.ic);const b=$('#sBody');b.innerHTML=`<p style="margin:0;color:var(--mute)">${t.d}</p>`+UI[id].html();
 try{UI[id].init(b,files)}catch(e){console.error(e);toast('Something went wrong opening this tool')}
 sheet.classList.add('open');document.body.style.overflow='hidden';setTimeout(()=>$('#sClose').focus(),50);
 if(location.hash!=='#'+id)history.replaceState(null,'','#'+id);
 const rec=[id,...store.get('recent',[]).filter(x=>x!==id)].slice(0,4);store.set('recent',rec);drawRecent()}
function closeTool(){if(!sheet.classList.contains('open'))return;sheet.classList.remove('open');document.body.style.overflow='';if(TOOLS.some(t=>'#'+t.id===location.hash))history.replaceState(null,'',location.pathname+location.search);lastFocus?.focus?.()}
$('#sClose').onclick=closeTool;
const route=()=>{const h=location.hash.slice(1);if(UI[h])openTool(h);else if(!h)closeTool()};
addEventListener('hashchange',route);

/* tool grid */
let cat='all';
function drawTools(){$('#cats').innerHTML=CATS.map(([k,l])=>`<button aria-pressed="${k===cat}" data-c="${k}">${l}</button>`).join('');
 $('#tgrid').innerHTML=TOOLS.filter(t=>cat==='all'||t.c===cat).map(t=>`<button class="tcard" data-t="${t.id}" style="--c:${t.col}"><span class="ico">${ic(t.ic)}</span>${t.tag?`<em>${t.tag}</em>`:''}<b>${t.n}</b><span>${t.d}</span></button>`).join('')}
$('#cats').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.c;drawTools()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)openTool(b.dataset.t)});
function drawRecent(){const rec=store.get('recent',[]).filter(id=>TOOLS.some(t=>t.id===id));const el=$('#recent');el.hidden=!rec.length;el.innerHTML='Recently used: '+rec.map(id=>`<button data-t="${id}">${TOOLS.find(t=>t.id===id).n}</button>`).join('')}
$('#quick').innerHTML=['image-to-pdf','pdf-to-image','upscale','word-to-pdf','excel-to-pdf'].map(id=>`<button data-t="${id}">${TOOLS.find(t=>t.id===id).n}</button>`).join('');
drawTools();drawRecent();

/* universal drop */
const kind=f=>{const n=f.name.toLowerCase();if(f.type==='application/pdf'||n.endsWith('.pdf'))return'pdf';if(f.type.startsWith('image/'))return'img';if(n.endsWith('.docx'))return'docx';if(/\.(xlsx|xls|csv|ods)$/.test(n))return'xl';return'?'};
const SUG={pdf:['pdf-to-image','pdf-to-word','merge-pdf','split-pdf','rotate-pdf','study-ai'],img:['image-to-pdf','upscale','compress'],docx:['word-to-pdf','study-ai'],xl:['excel-to-pdf']};
let pending=null;
function universal(files){const k=kind(files[0]);const s=$('#sugg');if(k==='?'){s.classList.add('on');s.innerHTML='<b>That file type isn\'t supported yet. Try PDF, images, DOCX or XLSX.</b>';return}
 pending=files.filter(f=>kind(f)===k);s.classList.add('on');s.innerHTML=`<b>${pending.length>1?pending.length+' files':esc(files[0].name)}:</b>`+SUG[k].map(id=>`<button data-u="${id}">${TOOLS.find(t=>t.id===id).n}</button>`).join('');
 if(sheet.classList.contains('open'))closeTool();$('#top').scrollIntoView({block:'start'})}
$('#sugg').onclick=e=>{const b=e.target.closest('[data-u]');if(b&&pending)openTool(b.dataset.u,pending)};
bindDZ($('#udz'),universal);
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();if(!sheet.classList.contains('open')&&e.dataTransfer.files.length)universal([...e.dataTransfer.files])});

/* command palette */
const PAL=[...TOOLS.map(t=>({l:t.n,s:'Tool',ic:t.ic,go:()=>openTool(t.id)})),{l:'Print cost estimator',s:'Section',ic:'print',go:()=>location.hash='print'},{l:'Find print & stationery shops',s:'Section',ic:'pin',go:()=>{location.hash='print';setTimeout(()=>$('#sArea').focus(),300)}},{l:'Bulk stationery order',s:'Section',ic:'cart',go:()=>location.hash='shop'},{l:'SGPA / CGPA calculator',s:'Study',ic:'cap',go:()=>location.hash='study'},{l:'Attendance planner',s:'Study',ic:'cap',go:()=>location.hash='study'},{l:'Focus timer',s:'Study',ic:'clock',go:()=>location.hash='study'}];
let palSel=0,palRes=PAL;
function palDraw(){const q=$('#palIn').value.toLowerCase().trim();palRes=PAL.filter(p=>!q||q.split(/\s+/).every(w=>(p.l+' '+p.s).toLowerCase().includes(w)));palSel=Math.min(palSel,Math.max(0,palRes.length-1));$('#palList').innerHTML=palRes.map((p,i)=>`<li role="option" data-i="${i}" aria-selected="${i===palSel}">${ic(p.ic)}${esc(p.l)}<small>${p.s}</small></li>`).join('')||'<li>No matches</li>'}
function palOpen(){$('#pal').classList.add('open');$('#palIn').value='';palSel=0;palDraw();$('#palIn').focus()}
function palClose(){$('#pal').classList.remove('open')}
function palGo(i){const p=palRes[i];palClose();if(p){closeTool();p.go()}}
$('#openPal').onclick=palOpen;$('#palIn').oninput=()=>{palSel=0;palDraw()};
$('#palList').onclick=e=>{const li=e.target.closest('li[data-i]');if(li)palGo(+li.dataset.i)};
$('#pal').onclick=e=>{if(e.target.id==='pal')palClose()};
addEventListener('keydown',e=>{const pal=$('#pal').classList.contains('open');
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();pal?palClose():palOpen();return}
 if(e.key==='/'&&!pal&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();palOpen();return}
 if(pal){if(e.key==='Escape')palClose();else if(e.key==='ArrowDown'){e.preventDefault();palSel=Math.min(palRes.length-1,palSel+1);palDraw()}else if(e.key==='ArrowUp'){e.preventDefault();palSel=Math.max(0,palSel-1);palDraw()}else if(e.key==='Enter')palGo(palSel);return}
 if(e.key==='Escape'&&sheet.classList.contains('open'))closeTool()});


route();
