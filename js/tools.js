// Satchel — the file tools. Each entry in UI has html() and init(root, files).
import {$,$$,esc,fmtB,inr,sleep,store,base,toast,IC,ic,TOOLS,CATS,need,openPdf,save,saveZip,toBlob,fileToImg,dz,bindDZ,prog,setP,seg,segv,parseRanges,expand,api} from './utils.js';

/* ---------- tool UIs ---------- */
const UI={};

UI.upscale={html:()=>`${dz('image/*',false,'Drop a photo to enhance','JPG, PNG or WebP. Works best on notes, slides and screenshots')}
<div class="opts"><div class="field">Enlarge${seg('uf',[[2,'2×'],[4,'4×']],2)}</div>
<label class="field" style="flex:1 1 160px">Sharpness<input type="range" id="uS" min="0" max="2" step="0.1" value="0.8"></label>
<label class="field" style="flex:1 1 160px">Smooth noise<input type="range" id="uN" min="0" max="2" step="0.1" value="0.4"></label>
<label class="field">Boost colour &amp; contrast<select id="uV"><option value="0">Off</option><option value="1" selected>Subtle</option><option value="2">Strong (documents)</option></select></label>
<label class="field">Save as<select id="uF"><option value="png">PNG</option><option value="jpg">JPG</option></select></label>
<button class="btn blue" id="uGo" disabled>${ic('upscale')}Enhance</button></div>${prog()}
<div id="uRes"></div>`,
init(r,files){let img,f,out;const res=$('#uRes',r);
 const load=async fs=>{f=fs[0];if(!f||!f.type.startsWith('image/'))return toast('Choose an image file');img=await fileToImg(f);$('#uGo',r).disabled=false;res.innerHTML=`<p class="note">${esc(f.name)} · ${img.naturalWidth}×${img.naturalHeight}px · ${fmtB(f.size)}</p><div class="cmp"><img src="${img.src}" alt="Original"></div>`};
 bindDZ($('.dz',r),load);if(files)load(files);
 $('#uGo',r).onclick=async()=>{let k=+segv(r,'uf');const W=img.naturalWidth,H=img.naturalHeight;while(k>1&&W*k*H*k>36e6)k/=2;if(k<+segv(r,'uf'))toast(`Using ${k}× so the image stays under 36 megapixels`);
  setP(r,.2,'Enlarging…');await sleep(30);
  out=enhance(img,k,+$('#uS',r).value,+$('#uN',r).value,+$('#uV',r).value,p=>setP(r,p,'Sharpening…'));
  setP(r,.95,'Preparing preview…');const b=await toBlob(out,'image/png');const u=URL.createObjectURL(b);setP(r,null);
  res.innerHTML=`<p class="note">${W}×${H}px → <b>${out.width}×${out.height}px</b>. Drag the handle to compare.</p><div class="cmp"><img src="${img.src}" alt="Original"><div class="after"><img src="${u}" alt="Enhanced"></div><div class="line"></div><span class="lab" style="left:10px">Before</span><span class="lab" style="right:10px">After ${k}×</span><input type="range" min="0" max="100" value="50" aria-label="Compare before and after"></div><div class="row" style="margin-top:14px"><button class="btn" id="uSave">${ic('dl')}Save enhanced image</button></div>`;
  const cmp=$('.cmp',res),rng=$('input',cmp);rng.oninput=()=>{$('.after',cmp).style.clipPath=`inset(0 0 0 ${rng.value}%)`;$('.line',cmp).style.left=rng.value+'%'};
  $('#uSave',r).onclick=async()=>{const jpg=$('#uF',r).value==='jpg';let c=out;if(jpg){c=document.createElement('canvas');c.width=out.width;c.height=out.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(out,0,0)}save(`${base(f)}-${k}x.${jpg?'jpg':'png'}`,await toBlob(c,jpg?'image/jpeg':'image/png',.94))}}
}};
const FILT=(()=>{try{const x=document.createElement('canvas').getContext('2d');x.filter='blur(1px)';return x.filter==='blur(1px)'}catch{return false}})();
function boxBlur(d,W,H){const o=new Uint8ClampedArray(d.length);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,g=0,b=0,n=0;for(let dy=-1;dy<=1;dy++){const yy=y+dy;if(yy<0||yy>=H)continue;for(let dx=-1;dx<=1;dx++){const xx=x+dx;if(xx<0||xx>=W)continue;const j=(yy*W+xx)*4;r+=d[j];g+=d[j+1];b+=d[j+2];n++}}const i=(y*W+x)*4;o[i]=r/n;o[i+1]=g/n;o[i+2]=b/n;o[i+3]=d[i+3]}return o}
function enhance(img,k,sharp,noise,vivid){
 let c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;let x=c.getContext('2d');
 if(noise>0&&FILT)x.filter=`blur(${noise*.45}px)`;x.drawImage(img,0,0);x.filter='none';
 for(let f=1;f<k;f*=2){const n=document.createElement('canvas');n.width=c.width*2;n.height=c.height*2;const nx=n.getContext('2d');nx.imageSmoothingEnabled=true;nx.imageSmoothingQuality='high';nx.drawImage(c,0,0,n.width,n.height);c=n}
 x=c.getContext('2d',{willReadFrequently:true});const W=c.width,H=c.height;
 if(sharp>0){const src=x.getImageData(0,0,W,H),d=src.data;let bl;
  if(FILT){const b=document.createElement('canvas');b.width=W;b.height=H;const bx=b.getContext('2d',{willReadFrequently:true});bx.filter=`blur(${.8+k*.35}px)`;bx.drawImage(c,0,0);bl=bx.getImageData(0,0,W,H).data}else bl=boxBlur(d,W,H);
  const a=sharp*1.1;for(let i=0;i<d.length;i+=4)for(let j=0;j<3;j++){const diff=d[i+j]-bl[i+j];if(diff>2||diff<-2)d[i+j]=d[i+j]+a*diff}
  x.putImageData(src,0,0)}
 if(vivid&&FILT){const t=document.createElement('canvas');t.width=W;t.height=H;const tx=t.getContext('2d');tx.filter=vivid==2?'contrast(1.18) saturate(1.05) brightness(1.04)':'contrast(1.06) saturate(1.12)';tx.drawImage(c,0,0);return t}
 return c}

UI['pdf-to-image']={html:()=>`${dz('application/pdf,.pdf',false,'Drop a PDF','Each page becomes an image')}
<div class="opts"><label class="field">Quality<select id="piD"><option value="96">Screen (96 dpi)</option><option value="150" selected>Standard (150 dpi)</option><option value="220">High (220 dpi)</option><option value="300">Print (300 dpi)</option></select></label>
<div class="field">Format${seg('pif',[['png','PNG'],['jpg','JPG']],'jpg')}</div>
<label class="field" style="flex:1 1 140px">Pages<input id="piR" value="all" placeholder="all or 1-3, 6"></label>
<button class="btn blue" id="piGo" disabled>Convert</button></div>${prog()}<div id="piOut"></div>`,
init(r,files){let pdf,f,outs=[];
 const load=async fs=>{f=fs[0];try{pdf=await openPdf(f)}catch(e){return toast(e.message.includes('library')?e.message:'That file could not be opened as a PDF')}$('#piGo',r).disabled=false;$('#piOut',r).innerHTML=`<p class="note">${esc(f.name)} · ${pdf.numPages} pages</p>`};
 bindDZ($('.dz',r),load);if(files)load(files);
 $('#piGo',r).onclick=async()=>{let pages;try{pages=expand(parseRanges($('#piR',r).value,pdf.numPages))}catch(e){return toast(e.message)}
  const sc=+$('#piD',r).value/72,jpg=segv(r,'pif')==='jpg';outs=[];const out=$('#piOut',r);out.innerHTML=`<div class="row" style="margin-bottom:12px"><button class="btn" id="piAll" disabled>${ic('dl')}Save all as ZIP</button></div><div class="thumbs"></div>`;const th=$('.thumbs',out);
  for(let i=0;i<pages.length;i++){setP(r,i/pages.length,`Rendering page ${pages[i]} of ${pdf.numPages}`);const pg=await pdf.getPage(pages[i]);const vp=pg.getViewport({scale:sc});const c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vp}).promise;
   const b=await toBlob(c,jpg?'image/jpeg':'image/png',.9);const nm=`${base(f)}-page-${pages[i]}.${jpg?'jpg':'png'}`;outs.push([nm,b]);
   const d=document.createElement('div');d.className='th';d.innerHTML=`<img alt="Page ${pages[i]}"><small>Page ${pages[i]} · ${fmtB(b.size)}</small><div class="tb"><button>Save</button></div>`;$('img',d).src=URL.createObjectURL(b);$('button',d).onclick=()=>save(nm,b);th.appendChild(d)}
  setP(r,null);$('#piAll',r).disabled=false;$('#piAll',r).onclick=()=>saveZip(base(f)+'-images.zip',outs)}
}};

UI['image-to-pdf']={html:()=>`${dz('image/*',true,'Drop photos or scans','Add as many as you like. Drag thumbnails to reorder')}
<div class="thumbs" id="ipT"></div>
<div class="opts"><label class="field">Page size<select id="ipS"><option value="a4">A4</option><option value="letter">Letter</option><option value="fit">Same as image</option></select></label>
<label class="field">Orientation<select id="ipO"><option value="auto">Auto per image</option><option value="p">Portrait</option><option value="l">Landscape</option></select></label>
<label class="field">Margin<select id="ipM"><option value="0">None</option><option value="18" selected>Small</option><option value="40">Wide</option></select></label>
<label class="field">Quality<select id="ipQ"><option value=".6">Smaller file</option><option value=".82" selected>Balanced</option><option value=".95">Best</option></select></label>
<label class="field" style="flex:1 1 160px">File name<input id="ipN" value="assignment"></label>
<button class="btn blue" id="ipGo" disabled>${ic('ipdf')}Create PDF</button></div>${prog()}`,
init(r,files){let list=[];const T=$('#ipT',r);let dragI=null;
 const draw=()=>{T.innerHTML=list.map((it,i)=>`<div class="th" draggable="true" data-i="${i}"><img src="${it.url}" alt="Image ${i+1}"><small>${i+1}. ${esc(it.f.name)}</small><div class="tb"><button data-a="l" aria-label="Move earlier">←</button><button data-a="x" aria-label="Remove">✕</button><button data-a="r" aria-label="Move later">→</button></div></div>`).join('');$('#ipGo',r).disabled=!list.length};
 const add=fs=>{fs.filter(f=>f.type.startsWith('image/')).forEach(f=>list.push({f,url:URL.createObjectURL(f)}));draw()};
 bindDZ($('.dz',r),add);if(files)add(files);
 T.onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.closest('.th').dataset.i;const a=b.dataset.a;if(a==='x')list.splice(i,1);else{const j=a==='l'?i-1:i+1;if(j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]]}draw()};
 T.addEventListener('dragstart',e=>{const t=e.target.closest('.th');if(!t)return;dragI=+t.dataset.i;t.classList.add('drag')});
 T.addEventListener('dragover',e=>{if(dragI!=null)e.preventDefault()});
 T.addEventListener('drop',e=>{const t=e.target.closest('.th');if(dragI==null||!t)return;e.preventDefault();e.stopPropagation();const j=+t.dataset.i;const [m]=list.splice(dragI,1);list.splice(j,0,m);dragI=null;draw()});
 T.addEventListener('dragend',()=>{dragI=null;$$('.th',T).forEach(t=>t.classList.remove('drag'))});
 $('#ipGo',r).onclick=async()=>{setP(r,.05,'Loading PDF engine…');try{await need('jspdf')}catch(e){setP(r,null);return toast(e.message)}const {jsPDF}=window.jspdf;
  const size=$('#ipS',r).value,ori=$('#ipO',r).value,m=+$('#ipM',r).value,q=+$('#ipQ',r).value;let doc;
  for(let i=0;i<list.length;i++){setP(r,(i+.5)/list.length,`Adding image ${i+1} of ${list.length}`);const img=await fileToImg(list[i].f);let w=img.naturalWidth,h=img.naturalHeight;const sc=Math.min(1,2400/Math.max(w,h));const c=document.createElement('canvas');c.width=Math.round(w*sc);c.height=Math.round(h*sc);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);const data=c.toDataURL('image/jpeg',q);
   let pw,ph,o;if(size==='fit'){pw=c.width*.75+m*2;ph=c.height*.75+m*2;o=pw>ph?'l':'p'}else{o=ori==='auto'?(w>h?'l':'p'):ori}
   const fmt=size==='fit'?[pw,ph]:size;if(!doc)doc=new jsPDF({unit:'pt',format:fmt,orientation:o,compress:true});else doc.addPage(fmt,o);
   const PW=doc.internal.pageSize.getWidth(),PH=doc.internal.pageSize.getHeight();const s=Math.min((PW-2*m)/c.width,(PH-2*m)/c.height);const dw=c.width*s,dh=c.height*s;doc.addImage(data,'JPEG',(PW-dw)/2,(PH-dh)/2,dw,dh,undefined,'FAST');await sleep(0)}
  setP(r,null);save(($('#ipN',r).value.trim()||'images')+'.pdf',doc.output('blob'))}
}};

UI['word-to-pdf']={html:()=>`${dz('.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document',false,'Drop a Word file (.docx)','Headings, lists, tables and images are kept. Older .doc files: save as .docx first')}
<div class="opts"><label class="field">Page size<select id="wpS"><option value="a4">A4</option><option value="letter">Letter</option></select></label><label class="field">Margin<select id="wpM"><option value="40">Normal</option><option value="24">Narrow</option><option value="60">Wide</option></select></label><button class="btn blue" id="wpGo" disabled>${ic('word')}Convert to PDF</button></div>${prog()}<div id="wpPrev"></div>`,
init(r,files){let f;
 const load=async fs=>{f=fs[0];if(!/\.docx$/i.test(f.name))return toast('Choose a .docx file');setP(r,.3,'Reading document…');try{await need('mammoth');const res=await mammoth.convertToHtml({arrayBuffer:await f.arrayBuffer()});$('#wpPrev',r).innerHTML=`<p class="note">Preview of ${esc(f.name)}</p><div class="page" id="wpPage"></div>`;const pg=$('#wpPage',r);pg.innerHTML=res.value;$$('script,iframe,object',pg).forEach(n=>n.remove());$('#wpGo',r).disabled=false}catch(e){toast('Could not read that document')}setP(r,null)};
 bindDZ($('.dz',r),load);if(files)load(files);
 $('#wpGo',r).onclick=async()=>{setP(r,.2,'Loading PDF engine…');try{await need('h2c','jspdf')}catch(e){setP(r,null);return toast(e.message)}const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'pt',format:$('#wpS',r).value});const m=+$('#wpM',r).value;const pg=$('#wpPage',r);const W=doc.internal.pageSize.getWidth()-2*m;
  const clone=pg.cloneNode(true);clone.style.cssText='position:fixed;left:-10000px;top:0;width:800px;max-height:none;overflow:visible;box-shadow:none;border-radius:0;padding:0;background:#fff;color:#111';document.body.appendChild(clone);setP(r,.55,'Laying out pages…');
  try{await doc.html(clone,{x:m,y:m,margin:[m,m,m,m],width:W,windowWidth:800,autoPaging:'text',html2canvas:{backgroundColor:'#fff'}});setP(r,null);save(base(f)+'.pdf',doc.output('blob'))}catch(e){setP(r,null);toast('Conversion failed on this document')}finally{clone.remove()}}
}};

function xmlEsc(s){return s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
async function makeDocx(paras){await need('zip');const z=new JSZip();
 z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 const body=paras.map(p=>p.br?'<w:p><w:r><w:br w:type="page"/></w:r></w:p>':`<w:p><w:pPr><w:spacing w:after="${p.h?120:160}"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>${p.h?'<w:b/>':''}<w:sz w:val="${p.h?Math.min(40,Math.max(26,Math.round(p.size*2))):22}"/></w:rPr><w:t xml:space="preserve">${xmlEsc(p.t)}</w:t></w:r></w:p>`).join('');
 z.file('word/document.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`);
 return z.generateAsync({type:'blob'})}
async function pdfLines(pdf,onp){const pages=[];for(let n=1;n<=pdf.numPages;n++){onp&&onp(n);const pg=await pdf.getPage(n);const tc=await pg.getTextContent();const items=tc.items.filter(i=>i.str!=null&&i.str.trim()!==''||i.hasEOL).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width,z:Math.hypot(i.transform[2],i.transform[3])||i.height||10}));items.sort((a,b)=>b.y-a.y||a.x-b.x);const lines=[];for(const it of items){if(!it.s)continue;const L=lines[lines.length-1];if(L&&Math.abs(L.y-it.y)<it.z*.5){const gap=it.x-L.end;L.t+=(gap>it.z*.2&&!/\s$/.test(L.t)&&!/^\s/.test(it.s)?' ':'')+it.s;L.end=it.x+it.w;L.z=Math.max(L.z,it.z)}else lines.push({t:it.s,y:it.y,end:it.x+it.w,z:it.z})}pages.push(lines)}return pages}
function linesToParas(pages){const zs=pages.flat().map(l=>l.z).sort((a,b)=>a-b);const med=zs[Math.floor(zs.length/2)]||10;const out=[];pages.forEach((lines,pi)=>{if(pi)out.push({br:1});let cur=null,prevY=null;for(const l of lines){const h=l.z>=med*1.2;const gap=prevY==null?0:prevY-l.y;if(cur&&!h&&!cur.h&&gap<l.z*1.75&&Math.abs(cur.size-l.z)<1.5){cur.t=cur.t.replace(/-$/,'')+(/-$/.test(cur.t)?'':' ')+l.t.trim()}else{cur={t:l.t.trim(),h,size:l.z};out.push(cur)}prevY=l.y}});return out}
UI['pdf-to-word']={html:()=>`${dz('application/pdf,.pdf',false,'Drop a PDF','Text, paragraphs and headings become an editable Word document')}
<div class="opts"><button class="btn blue" id="pwGo" disabled>${ic('pword')}Convert to .docx</button><button class="btn ghost" id="pwCopy" disabled>Copy all text</button><span class="note">Scanned PDFs are pictures with no text layer; use PDF to image for those.</span></div>${prog()}<div id="pwOut"></div>`,
init(r,files){let f,paras;
 const load=async fs=>{f=fs[0];let pdf;try{pdf=await openPdf(f)}catch(e){return toast('That file could not be opened as a PDF')}const pages=await pdfLines(pdf,n=>setP(r,n/pdf.numPages,`Reading page ${n} of ${pdf.numPages}`));setP(r,null);paras=linesToParas(pages);const words=paras.reduce((s,p)=>s+(p.t?p.t.split(/\s+/).length:0),0);
  if(words<5){$('#pwOut',r).innerHTML='<p>No selectable text found. This looks like a scanned PDF.</p>';return}
  $('#pwGo',r).disabled=$('#pwCopy',r).disabled=false;const o=$('#pwOut',r);o.innerHTML=`<p class="note">${esc(f.name)} · ${pdf.numPages} pages · about ${words.toLocaleString()} words</p><div class="txtprev"></div>`;const tp=$('.txtprev',o);paras.slice(0,400).forEach(p=>{const e=document.createElement(p.br?'hr':p.h?'h3':'p');if(!p.br)e.textContent=p.t;if(p.h)e.style.margin='14px 0 6px';tp.appendChild(e)})};
 bindDZ($('.dz',r),load);if(files)load(files);
 $('#pwGo',r).onclick=async()=>{setP(r,.5,'Building Word file…');try{const b=await makeDocx(paras);setP(r,null);save(base(f)+'.docx',b)}catch(e){setP(r,null);toast(e.message)}};
 $('#pwCopy',r).onclick=async()=>{try{await navigator.clipboard.writeText(paras.filter(p=>!p.br).map(p=>p.t).join('\n\n'));toast('Text copied')}catch{toast('Copy was blocked by the browser')}}
}};

UI['excel-to-pdf']={html:()=>`${dz('.xlsx,.xls,.csv,.ods',false,'Drop an Excel or CSV file','.xlsx, .xls, .csv or .ods')}
<div class="opts"><label class="field">Sheet<select id="xS" disabled></select></label><label class="field">Orientation<select id="xO"><option value="p">Portrait</option><option value="l">Landscape</option></select></label><label class="field">Text size<select id="xF"><option>7</option><option selected>9</option><option>11</option></select></label><label class="field">Style<select id="xT"><option value="striped">Striped</option><option value="grid">Grid</option><option value="plain">Plain</option></select></label><label class="field" style="flex:1 1 170px">Title on top<input id="xTi" placeholder="optional"></label><label class="field">First row is header<select id="xH"><option value="1">Yes</option><option value="0">No</option></select></label><button class="btn blue" id="xGo" disabled>${ic('xl')}Export PDF</button></div>${prog()}<div id="xOut"></div>`,
init(r,files){let f,wb,rows=[];
 const show=()=>{const ws=wb.Sheets[$('#xS',r).value];rows=XLSX.utils.sheet_to_json(ws,{header:1,raw:false,defval:''}).filter(rw=>rw.some(c=>String(c).trim()!==''));const cols=Math.max(0,...rows.map(rw=>rw.length));rows=rows.map(rw=>Array.from({length:cols},(_,i)=>rw[i]??''));if(cols>8)$('#xO',r).value='l';
  const o=$('#xOut',r);o.innerHTML=`<p class="note">${rows.length} rows × ${cols} columns${rows.length>40?' · showing first 40':''}</p><div class="scroll"><table class="prev"></table></div>`;const t=$('table',o);rows.slice(0,40).forEach((rw,i)=>{const tr=t.insertRow();rw.forEach(c=>{const td=document.createElement(i===0&&$('#xH',r).value==='1'?'th':'td');td.textContent=c;tr.appendChild(td)})});$('#xGo',r).disabled=!rows.length};
 const load=async fs=>{f=fs[0];setP(r,.3,'Reading spreadsheet…');try{await need('xlsx');wb=XLSX.read(new Uint8Array(await f.arrayBuffer()),{type:'array'});const s=$('#xS',r);s.innerHTML=wb.SheetNames.map(n=>`<option>${esc(n)}</option>`).join('');s.disabled=wb.SheetNames.length<2;$('#xTi',r).value=base(f);show()}catch(e){toast('Could not read that spreadsheet')}setP(r,null)};
 bindDZ($('.dz',r),load);if(files)load(files);$('#xS',r).onchange=show;$('#xH',r).onchange=show;
 $('#xGo',r).onclick=async()=>{setP(r,.3,'Building PDF…');try{await need('autotable')}catch(e){setP(r,null);return toast(e.message)}const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'pt',format:'a4',orientation:$('#xO',r).value});const ti=$('#xTi',r).value.trim();if(ti){doc.setFontSize(15);doc.text(ti,30,36)}const hd=$('#xH',r).value==='1';
  doc.autoTable({head:hd?[rows[0]]:undefined,body:hd?rows.slice(1):rows,startY:ti?48:30,theme:$('#xT',r).value,margin:{left:30,right:30,bottom:36},styles:{fontSize:+$('#xF',r).value,cellPadding:3,overflow:'linebreak'},headStyles:{fillColor:[42,77,255],textColor:255},didDrawPage:()=>{doc.setFontSize(8);doc.setTextColor(120);doc.text('Page '+doc.internal.getNumberOfPages(),doc.internal.pageSize.getWidth()-60,doc.internal.pageSize.getHeight()-16)}});
  setP(r,null);save(base(f)+'.pdf',doc.output('blob'))}
}};

UI['merge-pdf']={html:()=>`${dz('application/pdf,.pdf',true,'Drop PDFs to merge','Add files in any order, then arrange them')}<div class="list" id="mL"></div><div class="opts"><label class="field" style="flex:1 1 200px">File name<input id="mN" value="merged"></label><button class="btn blue" id="mGo" disabled>${ic('merge')}Merge &amp; save</button></div>${prog()}`,
init(r,files){let list=[];const L=$('#mL',r);
 const draw=()=>{L.innerHTML=list.map((it,i)=>`<div class="li" data-i="${i}"><b>${i+1}</b><span>${esc(it.f.name)}</span><small>${it.n?it.n+' pages · ':''}${fmtB(it.f.size)}</small><button class="ib" data-a="u" aria-label="Move up">↑</button><button class="ib" data-a="d" aria-label="Move down">↓</button><button class="ib" data-a="x" aria-label="Remove">✕</button></div>`).join('');$('#mGo',r).disabled=list.length<2};
 const add=async fs=>{for(const f of fs.filter(f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name))){const it={f};list.push(it);draw();try{await need('pdflib');const d=await PDFLib.PDFDocument.load(await f.arrayBuffer(),{ignoreEncryption:true});it.n=d.getPageCount();it.doc=d}catch{it.bad=1;toast(f.name+' could not be read')}draw()}};
 bindDZ($('.dz',r),add);if(files)add(files);
 L.onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.closest('.li').dataset.i,a=b.dataset.a;if(a==='x')list.splice(i,1);else{const j=a==='u'?i-1:i+1;if(j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]]}draw()};
 $('#mGo',r).onclick=async()=>{const out=await PDFLib.PDFDocument.create();const ok=list.filter(i=>i.doc);for(let k=0;k<ok.length;k++){setP(r,k/ok.length,'Adding '+ok[k].f.name);const ps=await out.copyPages(ok[k].doc,ok[k].doc.getPageIndices());ps.forEach(p=>out.addPage(p))}setP(r,.95,'Saving…');const b=new Blob([await out.save()],{type:'application/pdf'});setP(r,null);save(($('#mN',r).value.trim()||'merged')+'.pdf',b)}
}};

UI['split-pdf']={html:()=>`${dz('application/pdf,.pdf',false,'Drop a PDF to split')}<div class="opts"><label class="field" style="flex:1 1 200px">Pages or ranges<input id="spR" placeholder="e.g. 1-3, 5, 9-"></label><label class="field">Output<select id="spM"><option value="one">One PDF with those pages</option><option value="ranges">A PDF for each range (ZIP)</option><option value="each">Every page separately (ZIP)</option></select></label><button class="btn blue" id="spGo" disabled>${ic('split')}Split</button></div>${prog()}<p class="note" id="spI"></p>`,
init(r,files){let f,doc;
 const load=async fs=>{f=fs[0];try{await need('pdflib');doc=await PDFLib.PDFDocument.load(await f.arrayBuffer(),{ignoreEncryption:true})}catch{return toast('That file could not be opened as a PDF')}$('#spI',r).textContent=`${f.name} has ${doc.getPageCount()} pages.`;$('#spR',r).value='1-'+doc.getPageCount();$('#spGo',r).disabled=false};
 bindDZ($('.dz',r),load);if(files)load(files);
 const sub=async idx=>{const o=await PDFLib.PDFDocument.create();(await o.copyPages(doc,idx.map(i=>i-1))).forEach(p=>o.addPage(p));return new Blob([await o.save()],{type:'application/pdf'})};
 $('#spGo',r).onclick=async()=>{let rs;try{rs=parseRanges($('#spR',r).value,doc.getPageCount())}catch(e){return toast(e.message)}const m=$('#spM',r).value;setP(r,.3,'Splitting…');
  if(m==='one'){const b=await sub(expand(rs));setP(r,null);return save(`${base(f)}-pages.pdf`,b)}
  const groups=m==='each'?expand(rs).map(p=>[[p,p]]):rs.map(x=>[x]);const ents=[];for(let i=0;i<groups.length;i++){setP(r,i/groups.length,`Part ${i+1} of ${groups.length}`);const [a,b]=groups[i][0];ents.push([`${base(f)}-${a===b?'p'+a:'p'+a+'-'+b}.pdf`,await sub(expand(groups[i]))])}setP(r,null);saveZip(base(f)+'-split.zip',ents)}
}};

UI['rotate-pdf']={html:()=>`${dz('application/pdf,.pdf',false,'Drop a PDF')}<div class="opts"><label class="field">Rotate<select id="roA"><option value="0">Don't rotate</option><option value="90" selected>90° clockwise</option><option value="180">180°</option><option value="270">90° anticlockwise</option></select></label><label class="field" style="flex:1 1 150px">Which pages<input id="roR" value="all"></label><label class="field">Page numbers<select id="roN"><option value="none">None</option><option value="bc" selected>Bottom centre</option><option value="br">Bottom right</option></select></label><label class="field">Start numbering at<input id="roS" type="number" value="1" style="width:100px"></label><button class="btn blue" id="roGo" disabled>${ic('rot')}Apply &amp; save</button></div>${prog()}<p class="note" id="roI"></p>`,
init(r,files){let f,buf;
 const load=async fs=>{f=fs[0];try{await need('pdflib');buf=await f.arrayBuffer();const d=await PDFLib.PDFDocument.load(buf,{ignoreEncryption:true});$('#roI',r).textContent=`${f.name} · ${d.getPageCount()} pages`;$('#roGo',r).disabled=false}catch{toast('That file could not be opened as a PDF')}};
 bindDZ($('.dz',r),load);if(files)load(files);
 $('#roGo',r).onclick=async()=>{const {PDFDocument,degrees,StandardFonts,rgb}=PDFLib;const d=await PDFDocument.load(buf.slice(0),{ignoreEncryption:true});const n=d.getPageCount();let sel;try{sel=new Set(expand(parseRanges($('#roR',r).value,n)))}catch(e){return toast(e.message)}setP(r,.4,'Updating pages…');const ang=+$('#roA',r).value,pos=$('#roN',r).value,st=+$('#roS',r).value||1;const font=await d.embedFont(StandardFonts.Helvetica);
  d.getPages().forEach((p,i)=>{if(sel.has(i+1)&&ang)p.setRotation(degrees((p.getRotation().angle+ang)%360));if(pos!=='none'){const {width:w}=p.getSize();const t=String(st+i);const tw=font.widthOfTextAtSize(t,10);p.drawText(t,{x:pos==='bc'?w/2-tw/2:w-36-tw,y:20,size:10,font,color:rgb(.25,.25,.25)})}});
  const b=new Blob([await d.save()],{type:'application/pdf'});setP(r,null);save(base(f)+'-fixed.pdf',b)}
}};

UI.compress={html:()=>`${dz('image/*',true,'Drop images to compress','Great for exam forms and portals with size limits')}
<div class="opts"><label class="field">Format<select id="cF"><option value="jpg">JPG</option><option value="webp">WebP</option></select></label><label class="field" style="flex:1 1 160px">Quality <output id="cQo">75%</output><input type="range" id="cQ" min="0.3" max="0.95" step="0.05" value="0.75"></label><label class="field">Max width<select id="cW"><option value="0">Keep size</option><option value="2000">2000px</option><option value="1280" selected>1280px</option><option value="800">800px</option><option value="400">400px (photos for forms)</option></select></label><label class="field">Target size<select id="cT"><option value="0">No target</option><option value="50">Under 50 KB</option><option value="100">Under 100 KB</option><option value="200">Under 200 KB</option><option value="500">Under 500 KB</option></select></label><button class="btn blue" id="cGo" disabled>${ic('comp')}Compress</button></div>${prog()}<div id="cOut"></div>`,
init(r,files){let list=[],outs=[];const q=$('#cQ',r);q.oninput=()=>$('#cQo',r).textContent=Math.round(q.value*100)+'%';
 const add=fs=>{list=list.concat(fs.filter(f=>f.type.startsWith('image/')));$('#cOut',r).innerHTML=`<p class="note">${list.length} image${list.length>1?'s':''} ready · ${fmtB(list.reduce((s,f)=>s+f.size,0))}</p>`;$('#cGo',r).disabled=!list.length};
 bindDZ($('.dz',r),add);if(files)add(files);
 $('#cGo',r).onclick=async()=>{const fmt=$('#cF',r).value,mime=fmt==='webp'?'image/webp':'image/jpeg',mw=+$('#cW',r).value,tgt=+$('#cT',r).value*1024;outs=[];
  for(let i=0;i<list.length;i++){setP(r,i/list.length,`Compressing ${i+1} of ${list.length}`);const img=await fileToImg(list[i]);let w=img.naturalWidth,h=img.naturalHeight;if(mw&&w>mw){h=Math.round(h*mw/w);w=mw}let qq=+q.value,b,scale=1;
   for(let t=0;t<12;t++){const c=document.createElement('canvas');c.width=Math.round(w*scale);c.height=Math.round(h*scale);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(img,0,0,c.width,c.height);b=await toBlob(c,mime,qq);if(!tgt||b.size<=tgt)break;if(qq>.45)qq-=.1;else scale*=.85}
   outs.push({f:list[i],b,name:`${base(list[i])}-small.${fmt}`})}
  setP(r,null);const tb=outs.reduce((s,o)=>s+o.f.size,0),ta=outs.reduce((s,o)=>s+o.b.size,0);
  const o=$('#cOut',r);o.innerHTML=`<p><b>${fmtB(tb)} → ${fmtB(ta)}</b> · ${Math.max(0,Math.round((1-ta/tb)*100))}% smaller</p><div class="row" style="margin-bottom:12px"><button class="btn" id="cAll">${ic('dl')}Save all as ZIP</button></div><div class="thumbs"></div>`;const th=$('.thumbs',o);
  outs.forEach(x=>{const d=document.createElement('div');d.className='th';d.innerHTML=`<img alt=""><small></small><div class="tb"><button>Save</button></div>`;$('img',d).src=URL.createObjectURL(x.b);$('small',d).textContent=`${fmtB(x.f.size)} → ${fmtB(x.b.size)}`;$('button',d).onclick=()=>save(x.name,x.b);th.appendChild(d)});
  $('#cAll',r).onclick=()=>saveZip('compressed-images.zip',outs.map(x=>[x.name,x.b]))}
}};

UI.qr={html:()=>`<div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))"><div style="display:grid;gap:14px;align-content:start">
<div class="field">Type${seg('qt',[['link','Link or text'],['wifi','Wi-Fi'],['upi','UPI payment']],'link')}</div>
<div id="qF"></div>
<div class="row"><label class="field">Colour<input type="color" id="qC" value="#121212"></label><label class="field">Background<input type="color" id="qB" value="#ffffff"></label><label class="field">Style<select id="qS"><option value="sq">Square</option><option value="dot" selected>Rounded dots</option></select></label></div>
<button class="btn blue" id="qSave">${ic('dl')}Save PNG</button></div>
<div class="qrbox"><canvas id="qCv" width="600" height="600" aria-label="QR code preview"></canvas><p class="note" id="qMsg"></p></div></div>`,
init(r){const F={link:`<label class="field">Link or text<input id="q1" value="https://github.com/" placeholder="https://"></label>`,wifi:`<div class="grid2"><label class="field">Network name<input id="q1" value="Hostel-Block4"></label><label class="field">Password<input id="q2" value="" autocomplete="off"></label></div>`,upi:`<div class="grid2"><label class="field">UPI ID<input id="q1" placeholder="name@bank"></label><label class="field">Name<input id="q2" placeholder="Payee name"></label><label class="field">Amount (₹)<input id="q3" type="number" placeholder="optional"></label><label class="field">Note<input id="q4" value="Canteen split"></label></div>`};
 const v=id=>$('#'+id,r)?.value.trim()||'';
 const text=()=>{const t=segv(r,'qt');if(t==='wifi'){const e=s=>s.replace(/([\\;,:"])/g,'\\$1');return `WIFI:T:${v('q2')?'WPA':'nopass'};S:${e(v('q1'))};P:${e(v('q2'))};;`}if(t==='upi'){if(!v('q1'))return '';const p=new URLSearchParams({pa:v('q1'),pn:v('q2')||v('q1')});if(v('q3'))p.set('am',v('q3'));if(v('q4'))p.set('tn',v('q4'));p.set('cu','INR');return 'upi://pay?'+p.toString()}return v('q1')};
 const draw=async()=>{await need('qr');const cv=$('#qCv',r),x=cv.getContext('2d');const t=text();x.fillStyle=$('#qB',r).value;x.fillRect(0,0,600,600);if(!t){$('#qMsg',r).textContent='Fill in the details to make a code';return}
  if(qrcode.stringToBytesFuncs)qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];let q;try{q=qrcode(0,'M');q.addData(t);q.make()}catch{$('#qMsg',r).textContent='Too much text for one code';return}
  const n=q.getModuleCount(),pad=40,s=(600-pad*2)/n,dot=$('#qS',r).value==='dot';x.fillStyle=$('#qC',r).value;
  const finder=(rr,cc)=>(rr<7&&cc<7)||(rr<7&&cc>=n-7)||(rr>=n-7&&cc<7);
  for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(q.isDark(a,b)){const X=pad+b*s,Y=pad+a*s;if(dot&&!finder(a,b)){x.beginPath();x.arc(X+s/2,Y+s/2,s*.42,0,7);x.fill()}else x.fillRect(X,Y,s+.5,s+.5)}
  $('#qMsg',r).textContent=segv(r,'qt')==='upi'?'Scan with any UPI app to pay':segv(r,'qt')==='wifi'?'Scan with a phone camera to join':''};
 const setT=()=>{$('#qF',r).innerHTML=F[segv(r,'qt')];draw()};
 r.addEventListener('input',e=>{if(e.target.name==='qt')setT();else draw()});setT();
 $('#qSave',r).onclick=async()=>{if(!text())return toast('Add some content first');save('qr-code.png',await toBlob($('#qCv',r)))}
}};


export {UI,pdfLines,linesToParas};
