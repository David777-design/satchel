// Satchel — print cost estimator and nearby shop finder.
import {$,$$,esc,fmtB,inr,sleep,store,base,toast,IC,ic,TOOLS,CATS,need,openPdf,save,saveZip,toBlob,fileToImg,dz,bindDZ,prog,setP,seg,segv,parseRanges,expand,api} from './utils.js';

/* ---------- print estimator ---------- */
const PI=['pPages','pCopies','pColor','pSides','pBind','pPaper','rBW','rCol','rSpiral','rSoft','rHard','rStaple'];
function est(){const g=id=>$('#'+id).value,n=id=>Math.max(0,+g(id)||0);const pages=n('pPages'),cp=Math.max(1,n('pCopies')),col=g('pColor')==='color',ds=g('pSides')==='2';const sides=pages*cp,sheets=(ds?Math.ceil(pages/2):pages)*cp;const pr=sides*(col?n('rCol'):n('rBW'));const paper=g('pPaper')==='100'?sheets*.5:0;const bmap={none:0,staple:n('rStaple'),spiral:n('rSpiral'),soft:n('rSoft'),hard:n('rHard')};const bind=bmap[g('pBind')]*cp;const tot=pr+paper+bind;
 $('#pTotal').textContent=inr(tot);$('#pBreak').innerHTML=[[`${sides} printed sides`,pr],[`${sheets} sheets of paper`,paper],[`Binding × ${cp}`,bind]].filter(x=>x[1]||x[0].includes('sides')).map(([a,b])=>`<li><span>${a}</span><span>${inr(b)}</span></li>`).join('')+`<li><span>Per copy</span><span>${inr(tot/cp)}</span></li>`;
 store.set('print',Object.fromEntries(PI.map(id=>[id,g(id)])))}
(()=>{const s=store.get('print',null);if(s)PI.forEach(id=>{if(s[id]!=null)$('#'+id).value=s[id]})})();
PI.forEach(id=>$('#'+id).addEventListener('input',est));est();
bindDZ($('#pDrop'),async fs=>{try{const p=await openPdf(fs[0]);$('#pPages').value=p.numPages;est();toast(`${fs[0].name}: ${p.numPages} pages`)}catch{toast('Could not count pages in that file')}});

/* ---------- shops ---------- */
const mapsQ=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
function shopLinks(){const a=$('#sArea').value.trim();if(!a){$('#sMaps').innerHTML='';return}$('#sMaps').innerHTML=[['Xerox shops','xerox print shop'],['Stationery','stationery shop'],['Wholesale stationery','wholesale stationery'],['Binding','spiral binding shop']].map(([l,q])=>`<a href="${mapsQ(q+' near '+a)}" target="_blank" rel="noopener">${ic('pin')}${l} on Maps</a>`).join('')}
$('#sArea').value=store.get('area','');shopLinks();$('#sArea').addEventListener('input',()=>{store.set('area',$('#sArea').value);shopLinks()});
const KIND={'Print & xerox':'print','Stationery shop':'stationery','Bulk stationery wholesaler':'stationery','Binding & lamination':'print','Thesis & project printing':'print'};
// Asks our backend (/api/shops), which looks the area up on OpenStreetMap.
async function findShops(params){const msg=$('#sMsg'),out=$('#sRes');
 msg.innerHTML='<span class="dots"><i></i><i></i><i></i></span> Searching nearby…';out.innerHTML='';$('#sGo').disabled=$('#sLoc').disabled=true;
 try{const q=new URLSearchParams({...params,kind:KIND[$('#sType').value]||'print'});const {place,shops}=await api('/api/shops?'+q);
  msg.textContent=shops.length?`${shops.length} places within ${params.radius/1000} km of ${place}. Check timings before you go.`:`No mapped shops found near ${place}. Try the Maps links, or a wider radius.`;
  shops.forEach(s=>{const d=document.createElement('div');d.className='shopcard';d.innerHTML='<b></b><small class="a"></small><span class="note s"></span><div class="row"><a class="btn ghost m" target="_blank" rel="noopener" style="min-height:38px">Directions</a></div>';
   $('b',d).textContent=s.name;$('.a',d).textContent=[s.address,s.phone,s.hours].filter(Boolean).join(' · ');$('.s',d).textContent=`${s.type} · ${s.distance<1000?s.distance+' m':(s.distance/1000).toFixed(1)+' km'} away`;
   $('.m',d).href=`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}`;out.appendChild(d)})}
 catch(e){msg.textContent=e.message||'Search failed. Use the map links above.'}
 $('#sGo').disabled=$('#sLoc').disabled=false}
$('#sGo').onclick=()=>{const area=$('#sArea').value.trim();if(!area){$('#sMsg').textContent='Type your area first';$('#sArea').focus();return}findShops({q:area,radius:$('#sRad').value})};
$('#sLoc').onclick=()=>{if(!navigator.geolocation)return toast('Location is not available in this browser');$('#sMsg').textContent='Getting your location…';
 navigator.geolocation.getCurrentPosition(p=>findShops({lat:p.coords.latitude.toFixed(5),lon:p.coords.longitude.toFixed(5),radius:$('#sRad').value}),()=>{$('#sMsg').textContent='Location permission was denied. Type your area instead.'},{timeout:10000,maximumAge:300000})};

