// Satchel — shared helpers used by every other module.

const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtB=b=>b<1024?b+' B':b<1048576?(b/1024).toFixed(1)+' KB':(b/1048576).toFixed(2)+' MB';
const inr=n=>'₹'+(Math.round(n*100)/100).toLocaleString('en-IN',{maximumFractionDigits:2});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const store={get(k,d){try{const v=localStorage.getItem('satchel:'+k);return v?JSON.parse(v):d}catch{return d}},set(k,v){try{localStorage.setItem('satchel:'+k,JSON.stringify(v))}catch{}}};
const base=f=>f.name.replace(/\.[^.]+$/,'');
let tT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),3200)}

const IC={
 upscale:'<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
 pimg:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
 ipdf:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
 word:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M7.5 12l1.5 6 1.5-4 1.5 4 1.5-6"/>',
 pword:'<path d="M4 7V5a2 2 0 0 1 2-2h8l6 6v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2"/><path d="M2 12h9M8 9l3 3-3 3"/>',
 xl:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
 merge:'<path d="M8 3v5a4 4 0 0 0 4 4 4 4 0 0 1 4 4v5M16 3v5a4 4 0 0 1-4 4"/>',
 split:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>',
 comp:'<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
 qr:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM17 17h4v4h-4"/>',
 ai:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
 rot:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
 print:'<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>',
 pin:'<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 cart:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 7H6"/>',
 cap:'<path d="M22 10L12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 dl:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>'
};
const ic=(k,c='i')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]||''}</svg>`;

const TOOLS=[
 {id:'upscale',n:'Image upscaler',c:'image',ic:'upscale',col:'#ffd93b',d:'Enlarge and sharpen blurry photos of notes, whiteboards and posters up to 4×.',tag:'Popular'},
 {id:'pdf-to-image',n:'PDF to image',c:'pdf',ic:'pimg',col:'#b8f0d0',d:'Turn every page into a crisp PNG or JPG, saved one by one or as a ZIP.'},
 {id:'image-to-pdf',n:'Image to PDF',c:'pdf',ic:'ipdf',col:'#c9d4ff',d:'Combine phone photos of assignments into one neat, ordered PDF.',tag:'Popular'},
 {id:'word-to-pdf',n:'Word to PDF',c:'docs',ic:'word',col:'#c9d4ff',d:'Convert a .docx report or lab record into a ready-to-submit PDF.'},
 {id:'pdf-to-word',n:'PDF to Word',c:'docs',ic:'pword',col:'#ffd0c7',d:'Pull the text out of a PDF into an editable .docx document.'},
 {id:'excel-to-pdf',n:'Excel to PDF',c:'docs',ic:'xl',col:'#b8f0d0',d:'Import an .xlsx or .csv sheet and export a clean, paginated PDF table.'},
 {id:'merge-pdf',n:'Merge PDFs',c:'pdf',ic:'merge',col:'#ffd93b',d:'Join cover page, index and chapters into one file in the order you choose.'},
 {id:'split-pdf',n:'Split & extract pages',c:'pdf',ic:'split',col:'#ffd0c7',d:'Pull out page ranges or break a PDF into single pages.'},
 {id:'rotate-pdf',n:'Rotate & number pages',c:'pdf',ic:'rot',col:'#e3d4ff',d:'Fix sideways scans and stamp page numbers before printing.'},
 {id:'compress',n:'Compress images',c:'image',ic:'comp',col:'#e3d4ff',d:'Shrink photos under portal upload limits like 200 KB without visible loss.'},
 {id:'qr',n:'QR maker',c:'study',ic:'qr',col:'#ffd93b',d:'QR codes for links, Wi-Fi, or a UPI request to split the canteen bill.'},
 {id:'study-ai',n:'AI study buddy',c:'study',ic:'ai',col:'#c9d4ff',d:'Summaries, flashcards and quizzes from your own notes.',tag:'AI',jump:'#studyai'}
];
const CATS=[['all','All'],['pdf','PDF'],['image','Image'],['docs','Documents'],['study','Study']];

/* ---------- libraries, loaded on demand ---------- */
const CDN='https://cdnjs.cloudflare.com/ajax/libs/';
const LIB={pdfjs:[CDN+'pdf.js/3.11.174/pdf.min.js',CDN+'pdf.js/3.11.174/pdf.worker.min.js'],jspdf:[CDN+'jspdf/2.5.1/jspdf.umd.min.js'],autotable:[CDN+'jspdf/2.5.1/jspdf.umd.min.js',CDN+'jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'],h2c:[CDN+'html2canvas/1.4.1/html2canvas.min.js'],mammoth:[CDN+'mammoth/1.6.0/mammoth.browser.min.js'],xlsx:[CDN+'xlsx/0.18.5/xlsx.full.min.js'],pdflib:[CDN+'pdf-lib/1.17.1/pdf-lib.min.js'],zip:[CDN+'jszip/3.10.1/jszip.min.js'],qr:[CDN+'qrcode-generator/1.4.4/qrcode.min.js']};
const loaded={};
function script(u){return loaded[u]||(loaded[u]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=()=>{delete loaded[u];rej(new Error('Could not load a library. Check your connection.'))};document.head.appendChild(s)}))}
async function need(...names){for(const n of names)for(const u of LIB[n])await script(u);if(names.includes('pdfjs')&&window.pdfjsLib)pdfjsLib.GlobalWorkerOptions.workerSrc=LIB.pdfjs[1]}
async function openPdf(file){await need('pdfjs');const data=new Uint8Array(await file.arrayBuffer());return pdfjsLib.getDocument({data,isEvalSupported:false}).promise}

/* ---------- saving files & talking to the backend ---------- */
// Triggers a normal browser download for a Blob or string.
export async function save(name,data){
 const blob=data instanceof Blob?data:new Blob([data]);
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),4000);toast('Downloaded '+name);return true}
export async function saveZip(name,entries){await need('zip');const z=new JSZip();entries.forEach(([n,b])=>z.file(n,b));return save(name,await z.generateAsync({type:'blob'}))}
export const toBlob=(c,type='image/png',q=.92)=>new Promise(r=>c.toBlob(r,type,q));
export async function fileToImg(f){const img=new Image();img.src=URL.createObjectURL(f);await img.decode();return img}
// Calls one of our /api routes. Throws an Error whose message is safe to show.
export async function api(path,body){
 const res=await fetch(path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
 let data={};try{data=await res.json()}catch{}
 if(!res.ok)throw Object.assign(new Error(data.error||'Server error ('+res.status+')'),{status:res.status});
 return data}

/* ---------- shared UI bits ---------- */
const dz=(accept,multi,label,hint)=>`<label class="dz"><input type="file" accept="${accept}" ${multi?'multiple':''} hidden><b>${label}</b><span>${hint||'Drag files here or click to choose'}</span></label>`;
function bindDZ(el,cb){const inp=el.querySelector('input');inp.addEventListener('change',()=>{if(inp.files.length)cb([...inp.files]);inp.value=''});
 el.addEventListener('dragover',e=>{e.preventDefault();e.stopPropagation();el.classList.add('over')});
 el.addEventListener('dragleave',()=>el.classList.remove('over'));
 el.addEventListener('drop',e=>{e.preventDefault();e.stopPropagation();el.classList.remove('over');if(e.dataTransfer.files.length)cb([...e.dataTransfer.files])})}
const prog=()=>`<div class="prog"><div class="bar"><i></i></div><span></span></div>`;
function setP(root,frac,txt){const p=$('.prog',root);if(frac==null){p.classList.remove('on');return}p.classList.add('on');$('i',p).style.width=Math.round(frac*100)+'%';$('span',p).textContent=txt||''}
const seg=(name,opts,val)=>`<div class="seg" role="radiogroup">${opts.map(([v,l])=>`<label><input type="radio" name="${name}" value="${v}" ${v==val?'checked':''}><span>${l}</span></label>`).join('')}</div>`;
const segv=(root,name)=>$(`input[name="${name}"]:checked`,root)?.value;
function parseRanges(s,max){s=s.trim().toLowerCase();if(!s||s==='all')return[[1,max]];const out=[];for(const part of s.split(/[,;\s]+/).filter(Boolean)){const m=part.match(/^(\d*)\s*-\s*(\d*)$/);let a,b;if(m){a=m[1]?+m[1]:1;b=m[2]?+m[2]:max}else{a=b=+part}if(!a||!b||isNaN(a)||isNaN(b))throw new Error('Could not read "'+part+'"');a=Math.max(1,Math.min(max,a));b=Math.max(1,Math.min(max,b));out.push(a<=b?[a,b]:[b,a])}return out}
const expand=rs=>rs.flatMap(([a,b])=>Array.from({length:b-a+1},(_,i)=>a+i));


export {$,$$,esc,fmtB,inr,sleep,store,base,toast,IC,ic,TOOLS,CATS,need,openPdf,dz,bindDZ,prog,setP,seg,segv,parseRanges,expand};
