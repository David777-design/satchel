// Satchel — study corner: SGPA/CGPA, attendance, focus timer, AI study buddy.
import {$,$$,esc,fmtB,inr,sleep,store,base,toast,IC,ic,TOOLS,CATS,need,openPdf,save,saveZip,toBlob,fileToImg,dz,bindDZ,prog,setP,seg,segv,parseRanges,expand,api} from './utils.js';
import {pdfLines,linesToParas} from './tools.js';

/* ---------- study: SGPA ---------- */
const GR=[['O',10],['A+',9],['A',8],['B+',7],['B',6],['C',5],['P',4],['F',0]];
let subs=store.get('subs',[['Data structures',4,'A+'],['Discrete maths',4,'A'],['Computer organisation',3,'B+'],['DBMS',4,'O'],['DS lab',2,'A+']]);
function drawSubs(){$('#subj').innerHTML=`<div class="sr note"><span>Subject</span><span>Credits</span><span>Grade</span><span></span></div>`+subs.map((s,i)=>`<div class="sr" data-i="${i}"><input value="${esc(s[0])}" data-k="0" aria-label="Subject name"><input type="number" min="0" value="${s[1]}" data-k="1" aria-label="Credits"><select data-k="2" aria-label="Grade">${GR.map(([g,p])=>`<option ${g===s[2]?'selected':''} value="${g}">${g} (${p})</option>`).join('')}</select><button class="ib" data-x aria-label="Remove subject">✕</button></div>`).join('');gpa()}
function gpa(){let cr=0,pt=0;subs.forEach(s=>{const c=+s[1]||0;cr+=c;pt+=c*(GR.find(g=>g[0]===s[2])?.[1]??0)});const sg=cr?pt/cr:0;$('#sgpa').textContent=sg.toFixed(2);const pc=+$('#prevC').value,pr=+$('#prevCr').value;let cg=sg;if(pc&&pr){cg=(pc*pr+sg*cr)/(pr+cr);$('#cgpaOut').innerHTML=`New CGPA: <b style="color:var(--ink);font-size:18px">${cg.toFixed(2)}</b> over ${pr+cr} credits`}else $('#cgpaOut').textContent='Add your previous CGPA to see the updated cumulative CGPA.';$('#pct').textContent=(cg*9.5).toFixed(1)+'%';store.set('subs',subs)}
$('#subj').addEventListener('input',e=>{const row=e.target.closest('.sr[data-i]');if(!row||e.target.dataset.k==null)return;subs[+row.dataset.i][+e.target.dataset.k]=e.target.value;gpa()});
$('#subj').addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(b){subs.splice(+b.closest('.sr').dataset.i,1);drawSubs()}});
$('#addSubj').onclick=()=>{subs.push(['New subject',3,'A']);drawSubs();$('#subj .sr:last-child input').focus()};
['prevC','prevCr'].forEach(id=>$('#'+id).addEventListener('input',gpa));drawSubs();

/* attendance */
function att(){const a=Math.max(0,+$('#aA').value||0),t=Math.max(1,+$('#aT').value||1),req=Math.min(99.9,Math.max(1,+$('#aR').value||75))/100;const p=Math.min(1,a/t);$('#aPct').textContent=(p*100).toFixed(1)+'%';const bar=$('#aBar');bar.style.width=p*100+'%';bar.style.background=p>=req?'var(--ok)':'var(--red)';$('#aMark').style.left=req*100+'%';
 let m;if(p>=req){const can=Math.floor(a/req-t);m=can>0?`You can skip ${can} more class${can>1?'es':''} and still stay at ${Math.round(req*100)}%.`:`You're right at the line. Don't skip the next class.`}else{const need=Math.ceil((req*t-a)/(1-req));m=`Attend the next ${need} class${need>1?'es':''} in a row to get back to ${Math.round(req*100)}%.`}$('#aMsg').textContent=m;$('#aMsg').style.color=p>=req?'var(--ok)':'var(--red)'}
['aA','aT','aR'].forEach(id=>$('#'+id).addEventListener('input',att));att();

/* focus timer */
let tLen=25*60,tLeft=tLen,tRun=null,ac=null;const C=326.7;
const tDraw=()=>{$('#tTime').textContent=`${String(Math.floor(tLeft/60)).padStart(2,'0')}:${String(tLeft%60).padStart(2,'0')}`;$('#ringArc').style.strokeDashoffset=C*(1-tLeft/tLen)};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const sess=()=>{const s=store.get('sess',{});return s.d===today()?s.n:0};const tSess=()=>$('#tDone').textContent=`${sess()} session${sess()===1?'':'s'} today`;
function beep(){try{if(!ac)return;[0,.25,.5].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.setValueAtTime(.2,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+.2);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.22)})}catch{}}
function tStop(){clearInterval(tRun);tRun=null;$('#tStart').textContent='Start'}
$('#tStart').onclick=()=>{try{ac=ac||new AudioContext();ac.resume()}catch{}if(tRun)return tStop();$('#tStart').textContent='Pause';const end=Date.now()+tLeft*1000;tRun=setInterval(()=>{tLeft=Math.max(0,Math.round((end-Date.now())/1000));tDraw();if(!tLeft){tStop();beep();if(tLen>=25*60){store.set('sess',{d:today(),n:sess()+1});tSess()}toast(tLen>=25*60?'Session done. Take a break.':'Break over. Back to it.');tLeft=tLen;tDraw()}},250)};
$('#tReset').onclick=()=>{tStop();tLeft=tLen;tDraw()};
$$('input[name=pm]').forEach(i=>i.onchange=()=>{tStop();tLen=tLeft=+i.value*60;tDraw()});tDraw();tSess();

/* AI study buddy */
export async function aiLoadFile(f){$('#aiStat').textContent='Reading '+f.name+'…';try{let t='';if(/\.pdf$/i.test(f.name)){const pdf=await openPdf(f);const pages=await pdfLines(pdf);t=linesToParas(pages).filter(p=>!p.br).map(p=>p.t).join('\n')}else{await need('mammoth');t=(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value}$('#aiText').value=t.slice(0,60000);$('#aiStat').textContent=`Loaded ${f.name} · ${t.split(/\s+/).length.toLocaleString()} words`}catch{$('#aiStat').textContent='Could not read that file'}}
$('#aiFile').onchange=e=>{if(e.target.files[0])aiLoadFile(e.target.files[0]);e.target.value=''};
// The prompts live on the server (api/ai.js) so your API key and prompts stay private.
$('#aiGo').onclick=async()=>{const txt=$('#aiText').value.trim(),mode=segv(document,'aim'),out=$('#aiOut');if(!txt){$('#aiText').focus();$('#aiStat').textContent='Paste some notes or a topic first';return}
 $('#aiGo').disabled=true;out.innerHTML='<div class="aiout"><span class="dots"><i></i><i></i><i></i></span> Thinking…</div>';
 try{const r=await api('/api/ai',{mode,text:txt.slice(0,40000)});
  if(mode==='cards'){const arr=(r.data||[]).slice(0,24);
   out.innerHTML='<p class="note" style="margin:0 0 10px">Tap a card to flip it.</p><div class="fcs"></div>';const g=$('.fcs',out);arr.forEach(c=>{const b=document.createElement('button');b.className='fc';b.innerHTML='<div><p></p><p></p></div>';const [f,bk]=$$('p',b);f.textContent=c.q;bk.textContent=c.a;b.onclick=()=>b.classList.toggle('flip');g.appendChild(b)})}
  else if(mode==='quiz'){const arr=(r.data||[]).slice(0,10);let score=0,done=0;
   out.innerHTML='<div class="qz"></div><p class="aiout" id="qzS" style="margin-top:12px;min-height:0">Score: 0 / '+arr.length+'</p>';const qz=$('.qz',out);
   arr.forEach((q,i)=>{const d=document.createElement('div');d.className='q';const h=document.createElement('b');h.textContent=`${i+1}. ${q.q}`;d.appendChild(h);const why=document.createElement('span');why.className='note';(q.options||[]).forEach((o,j)=>{const b=document.createElement('button');b.className='opt';b.textContent=o;b.onclick=()=>{if(d.dataset.done)return;d.dataset.done=1;done++;if(j===q.answer)score++;$$('.opt',d).forEach((x,k)=>{if(k===q.answer)x.classList.add('right');else if(k===j)x.classList.add('wrong')});why.textContent=q.why||'';$('#qzS',out).textContent=`Score: ${score} / ${arr.length}`+(done===arr.length?(score===arr.length?' · Perfect!':' · Review the ones in red.'):'')};d.appendChild(b)});d.appendChild(why);qz.appendChild(d)})}
  else{const box=document.createElement('div');box.className='aiout';box.textContent=r.text||'';out.innerHTML='';out.appendChild(box);const cp=document.createElement('button');cp.className='btn';cp.textContent='Copy';cp.style.cssText='margin-top:10px;background:var(--blueink);color:var(--blue);border-color:var(--blueink)';out.appendChild(cp);cp.onclick=async()=>{try{await navigator.clipboard.writeText(box.textContent);toast('Copied')}catch{toast('Copy was blocked')}}}}
 catch(e){out.innerHTML='<div class="aiout"></div>';$('.aiout',out).textContent=e.message||'Something went wrong. Try shorter notes.'}
 $('#aiGo').disabled=false};

