// Satchel — bulk stationery catalogue, group cart and orders.
import {$,$$,esc,fmtB,inr,sleep,store,base,toast,IC,ic,TOOLS,CATS,need,openPdf,save,saveZip,toBlob,fileToImg,dz,bindDZ,prog,setP,seg,segv,parseRanges,expand,api} from './utils.js';

/* ---------- stationery ---------- */
const ART={
 book:'<rect x="14" y="6" width="56" height="62" rx="4" fill="#2a4dff"/><rect x="20" y="6" width="50" height="62" rx="3" fill="#5d78ff"/><rect x="30" y="20" width="30" height="10" rx="2" fill="#fff"/><g fill="#121212">'+[12,22,32,42,52,62].map(y=>`<rect x="10" y="${y}" width="10" height="3" rx="1.5"/>`).join('')+'</g>',
 longbook:'<rect x="22" y="2" width="44" height="68" rx="4" fill="#121212"/><rect x="26" y="2" width="40" height="68" rx="3" fill="#ffd93b"/><rect x="33" y="16" width="26" height="9" rx="2" fill="#fff"/>',
 pen:'<g transform="rotate(-35 40 36)"><rect x="12" y="31" width="56" height="10" rx="4" fill="#2a4dff"/><path d="M68 31l10 5-10 5z" fill="#c9ccd6"/><rect x="16" y="29" width="18" height="3" rx="1.5" fill="#121212"/></g><g transform="rotate(-35 40 48) translate(0 12)"><rect x="12" y="31" width="56" height="10" rx="4" fill="#121212"/><path d="M68 31l10 5-10 5z" fill="#c9ccd6"/></g>',
 pencil:'<g transform="rotate(-30 40 36)"><rect x="14" y="30" width="48" height="12" fill="#ffd93b"/><rect x="14" y="30" width="48" height="4" fill="#ffe680"/><path d="M62 30l14 6-14 6z" fill="#f4d6a8"/><path d="M71 34l5 2-5 2z" fill="#121212"/><rect x="8" y="30" width="6" height="12" rx="2" fill="#ff8fa3"/></g>',
 hl:'<g fill-opacity=".95">'+['#ffe14d','#ff8fa3','#7be0a8','#8fb2ff','#ffb35c'].map((c,i)=>`<rect x="${10+i*13}" y="${16+i%2*4}" width="11" height="46" rx="3" fill="${c}"/><rect x="${11+i*13}" y="${10+i%2*4}" width="9" height="8" rx="2" fill="#121212"/>`).join('')+'</g>',
 ream:'<path d="M10 30l30-14 30 14-30 14z" fill="#fff" stroke="#121212" stroke-width="2"/><path d="M10 30v18l30 14V44z" fill="#2a4dff"/><path d="M70 30v18L40 62V44z" fill="#5d78ff"/><text x="22" y="54" font-size="8" font-weight="700" fill="#fff" font-family="Inter">A4</text>',
 sticky:'<rect x="14" y="14" width="40" height="40" fill="#ff8fa3"/><rect x="24" y="22" width="40" height="40" fill="#ffe14d"/><path d="M52 62l12-12v12z" fill="#e6c200"/><path d="M31 33h24M31 40h18" stroke="#121212" stroke-width="2"/>',
 folder:'<path d="M10 18h22l6 6h32v38H10z" fill="#ffb35c"/><path d="M10 28h60v34H10z" fill="#ffd08a"/><path d="M14 16v-4h22l6 6" fill="none" stroke="#121212" stroke-width="2"/>',
 kit:'<rect x="8" y="14" width="64" height="44" rx="5" fill="#121212"/><path d="M14 52l20-32 20 32z" fill="none" stroke="#ffd93b" stroke-width="3"/><path d="M48 50a14 14 0 0 1 20 0" fill="none" stroke="#8fb2ff" stroke-width="3"/><rect x="14" y="20" width="52" height="4" fill="#c9ccd6"/>',
 calc:'<rect x="20" y="4" width="40" height="64" rx="6" fill="#2c2e36"/><rect x="25" y="10" width="30" height="13" rx="2" fill="#b8f0d0"/>'+[0,1,2,3].map(rw=>[0,1,2].map(c=>`<rect x="${25+c*11}" y="${28+rw*9}" width="8" height="6" rx="1.5" fill="${rw===3&&c===2?'#ffd93b':'#c9ccd6'}"/>`).join('')).join(''),
 graph:'<rect x="14" y="8" width="52" height="58" fill="#fff" stroke="#121212" stroke-width="2"/><path d="'+[1,2,3,4,5,6].map(i=>`M${14+i*8} 8v58M14 ${8+i*8.3}h52`).join('')+'" stroke="#7be0a8" stroke-width="1"/><path d="M18 58l14-16 10 6 18-26" fill="none" stroke="#d4321c" stroke-width="2.5"/>',
 eraser:'<g transform="rotate(-20 40 40)"><rect x="12" y="26" width="40" height="22" rx="4" fill="#ff8fa3"/><rect x="12" y="26" width="16" height="22" rx="4" fill="#8fb2ff"/></g><rect x="52" y="34" width="20" height="18" rx="3" fill="#ffd93b"/><circle cx="62" cy="43" r="4" fill="#121212"/>',
 marker:'<g>'+['#121212','#2a4dff','#d4321c','#137a43'].map((c,i)=>`<rect x="${12+i*15}" y="16" width="12" height="48" rx="4" fill="${c}"/><rect x="${12+i*15}" y="10" width="12" height="10" rx="3" fill="#c9ccd6"/>`).join('')+'</g>',
 stapler:'<path d="M8 52h64v8H8z" fill="#121212"/><path d="M12 30h52a8 8 0 0 1 8 8v8H12z" fill="#d4321c"/><path d="M12 46h60v6H12z" fill="#2c2e36"/>',
 pad:'<rect x="16" y="8" width="48" height="60" rx="5" fill="#a8743a"/><rect x="21" y="16" width="38" height="48" fill="#fff"/><rect x="30" y="4" width="20" height="10" rx="2" fill="#c9ccd6" stroke="#121212" stroke-width="1.5"/><path d="M26 30h28M26 38h28M26 46h20" stroke="#8fb2ff" stroke-width="2"/>',
 lab:'<rect x="18" y="6" width="46" height="62" rx="3" fill="#137a43"/><rect x="18" y="6" width="8" height="62" fill="#0d5a31"/><rect x="32" y="20" width="24" height="12" rx="2" fill="#fff"/>'
};
// Fallback catalogue; the live one comes from /api/catalog (edit api/_lib/catalog.js).
let ITEMS=[
 ['nb','Single-line notebook, 172 pages','Paper','book',60],['lnb','Long notebook A4, 200 pages','Paper','longbook',95],['ream','A4 copier paper, 500 sheets','Paper','ream',320],['graph','Graph sheets, pack of 50','Paper','graph',70],['lab','Lab record book','Paper','lab',85],['sticky','Sticky notes, 400 sheets','Paper','sticky',110],
 ['gel','Gel pens, pack of 10','Writing','pen',100],['pencil','HB pencils, box of 10','Writing','pencil',50],['hl','Highlighters, set of 5','Writing','hl',120],['wbm','Whiteboard markers, set of 4','Writing','marker',90],['eraser','Eraser and sharpener combo','Writing','eraser',40],
 ['folder','Spiral file folder','Files','folder',40],['pad','Exam pad (clipboard)','Files','pad',80],['stapler','Stapler with 1000 pins','Tools','stapler',120],['kit','Engineering drawing kit','Tools','kit',350],['calc','Scientific calculator','Tools','calc',650]
].map(([id,n,c,a,p])=>({id,n,c,a,p}));
const tierOf=q=>q>=100?.22:q>=50?.15:q>=10?.08:0;const nextT=q=>q<10?10:q<50?50:q<100?100:0;
let cart=store.get('cart',{}),scat='All';
function drawCat(){$('#scats').innerHTML=['All','Paper','Writing','Files','Tools'].map(c=>`<button aria-pressed="${c===scat}" data-s="${c}">${c}</button>`).join('');
 $('#catalog').innerHTML=ITEMS.filter(i=>scat==='All'||i.c===scat).map(i=>`<div class="item" data-id="${i.id}"><div class="art"><svg viewBox="0 0 80 72" aria-hidden="true">${ART[i.a]}</svg></div><b>${i.n}</b><div class="pr"><strong>${inr(i.p)}</strong>${cart[i.id]?`<span class="qty"><button data-q="-1" aria-label="One less">−</button><input value="${cart[i.id]}" inputmode="numeric" aria-label="Quantity of ${i.n}"><button data-q="1" aria-label="One more">+</button></span>`:`<button class="add" data-q="1">Add</button>`}</div></div>`).join('')}
function setQ(id,q){q=Math.max(0,Math.min(9999,Math.round(q)||0));if(q)cart[id]=q;else delete cart[id];store.set('cart',cart);drawCat();drawCart()}
$('#scats').onclick=e=>{const b=e.target.closest('button');if(b){scat=b.dataset.s;drawCat()}};
$('#catalog').addEventListener('click',e=>{const b=e.target.closest('button[data-q]');if(!b)return;const id=b.closest('.item').dataset.id;setQ(id,(cart[id]||0)+(+b.dataset.q))});
$('#catalog').addEventListener('change',e=>{if(e.target.matches('.qty input')){const id=e.target.closest('.item').dataset.id;setQ(id,+e.target.value)}});
function calc(){const lines=ITEMS.filter(i=>cart[i.id]).map(i=>{const q=cart[i.id],d=tierOf(q);return{...i,q,d,gross:i.p*q,net:i.p*q*(1-d)}});const gross=lines.reduce((s,l)=>s+l.gross,0),net=lines.reduce((s,l)=>s+l.net,0),del=+$('#cDel').value*(lines.length?1:0),tot=net+del,ppl=Math.max(1,+$('#cPeople').value||1);return{lines,gross,net,del,tot,ppl,units:lines.reduce((s,l)=>s+l.q,0)}}
function drawCart(){const c=calc();$('#cCount').textContent=`${c.units} item${c.units===1?'':'s'}`;
 $('#cLines').innerHTML=c.lines.length?c.lines.map(l=>{const nx=nextT(l.q);return`<div class="cline"><span>${l.q} × ${l.n}</span><b>${inr(l.net)}</b>${l.d?`<span class="disc">${Math.round(l.d*100)}% bulk discount applied</span><span></span>`:''}${nx?`<div style="grid-column:1/-1;display:grid;gap:3px"><div class="tier"><i style="width:${Math.min(100,l.q/nx*100)}%"></i></div><span class="note">${nx-l.q} more for ${Math.round(tierOf(nx)*100)}% off</span></div>`:''}</div>`}).join(''):'<p class="note" style="margin:0">Your order is empty. Add items from the catalogue.</p>';
 $('#cSum').innerHTML=`<div><span>Items</span><span>${inr(c.gross)}</span></div><div style="color:var(--ok)"><span>Bulk savings</span><span>−${inr(c.gross-c.net)}</span></div>${c.del?`<div><span>Delivery</span><span>${inr(c.del)}</span></div>`:''}<div class="big"><span>Total</span><span>${inr(c.tot)}</span></div>${c.ppl>1?`<div style="font-weight:600"><span>Each of ${c.ppl} people pays</span><span>${inr(c.tot/c.ppl)}</span></div>`:''}`;
 const msg=orderMsg(c);const ph=$('#cShop').value.replace(/\D/g,'');$('#cWa').href='https://wa.me/'+(ph?(ph.length===10?'91'+ph:ph):'')+'?text='+encodeURIComponent(msg);
 ['cSlip','cCopy','cPlace'].forEach(id=>$('#'+id).disabled=!c.lines.length);$('#cWa').style.pointerEvents=c.lines.length?'':'none';$('#cWa').style.opacity=c.lines.length?'':'.45';
 store.set('cartx',{p:$('#cPeople').value,d:$('#cDel').value,n:$('#cName').value,s:$('#cShop').value,ph:$('#cPhone').value})}
function orderMsg(c){const nm=$('#cName').value.trim();return`Hello, I'd like to place a bulk stationery order${nm?' for '+nm:''}:\n\n`+c.lines.map(l=>`• ${l.q} × ${l.n}`).join('\n')+`\n\nTotal items: ${c.units}\n${c.del?'Please deliver to our hostel.':'We will pick it up.'}\nCould you confirm availability and your price for this quantity? Thank you!`}
(()=>{const x=store.get('cartx',null);if(x){$('#cPeople').value=x.p||1;$('#cDel').value=x.d||0;$('#cName').value=x.n||'';$('#cShop').value=x.s||'';$('#cPhone').value=x.ph||''}})();
['cPeople','cDel','cName','cShop','cPhone'].forEach(id=>$('#'+id).addEventListener('input',drawCart));
$('#cClear').onclick=()=>{cart={};store.set('cart',cart);drawCat();drawCart()};
$('#cCopy').onclick=async()=>{try{await navigator.clipboard.writeText(orderMsg(calc()));toast('Order message copied')}catch{toast('Copy was blocked by the browser')}};
$('#cSlip').onclick=async()=>{try{await need('autotable')}catch(e){return toast(e.message)}const c=calc();const {jsPDF}=window.jspdf;const d=new jsPDF({unit:'pt',format:'a4'});const R=s=>s.replace('₹','Rs ');
 d.setFillColor(255,217,59);d.rect(0,0,595,80,'F');d.setFontSize(22);d.setTextColor(18);d.text('Stationery order slip',36,48);d.setFontSize(10);const now=new Date();d.text(`${$('#cName').value.trim()||'Group order'}  ·  ${now.toLocaleDateString('en-IN')}`,36,66);
 d.autoTable({startY:100,head:[['Item','Qty','Rate','Discount','Amount']],body:c.lines.map(l=>[l.n,l.q,R(inr(l.p)),l.d?Math.round(l.d*100)+'%':'-',R(inr(l.net))]),theme:'striped',headStyles:{fillColor:[18,18,18]},margin:{left:36,right:36}});
 let y=d.lastAutoTable.finalY+24;const line=(a,b,bold)=>{d.setFontSize(bold?14:11);d.text(a,360,y);d.text(b,559,y,{align:'right'});y+=bold?22:17};line('Items',R(inr(c.gross)));line('Bulk savings','-'+R(inr(c.gross-c.net)));if(c.del)line('Delivery',R(inr(c.del)));line('Total',R(inr(c.tot)),1);if(c.ppl>1)line(`Per person (${c.ppl})`,R(inr(c.tot/c.ppl)));
 d.setFontSize(9);d.setTextColor(110);d.text('Estimate based on catalogue prices. Final price as confirmed by the shop. Made with Satchel.',36,800);save('stationery-order.pdf',d.output('blob'))};
drawCat();drawCart();

// Sends the order to the backend, which re-prices it from the server catalogue and stores it.
$('#cPlace').onclick=async()=>{const c=calc(),name=$('#cName').value.trim(),phone=$('#cPhone').value.trim(),st=$('#cStatus');
 if(!name||!phone){$('#cDetails').open=true;(name?$('#cPhone'):$('#cName')).focus();st.textContent='Add your name and phone number so the shop can reach you.';return}
 $('#cPlace').disabled=true;st.textContent='Placing order…';
 try{const r=await api('/api/orders',{name,phone,people:c.ppl,delivery:+$('#cDel').value>0,items:c.lines.map(l=>({id:l.id,q:l.q}))});
  st.textContent=`Order ${r.id} received · total ${inr(r.total)}${r.stored?'':' (demo mode: not saved, add Redis to keep orders)'}. Keep this ID.`;
  const hist=[{id:r.id,total:r.total,at:Date.now()},...store.get('orders',[])].slice(0,10);store.set('orders',hist);toast('Order placed: '+r.id)}
 catch(e){st.textContent=e.message}
 $('#cPlace').disabled=false};
api('/api/catalog').then(d=>{if(Array.isArray(d.items)&&d.items.length){ITEMS=d.items.filter(i=>ART[i.a]);drawCat();drawCart()}}).catch(()=>{});
