// uvoz.js: čitanje izvoda iz banke (PDF/CSV) i prepoznavanje kategorije po opisu. Sve radi u browseru, fajl se nigdje ne šalje.
// opis -> kategorija
const nrm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d");
const GEN=new Set("nakup s z sa kartico kartica karticom karticno placilo placanje pos eftpos purchase payment card mastercard maestro visa debit debitna kreditna transakcija transaction brezkontaktno beskontaktno contactless pay paypal sumup ref reference referenca sklic namen opis to from sepa trajnik nakazilo nalog odliv kupovina trgovac merchant na u v pri dd doo sp gmbh ltd inc llc si ba hr rs de at it eur bam km usd nlb otp nkbm www com net org online bill mktp tc prejemnik placnik koda namena obroka obrok lj ljubljana celje maribor kranj koper velenje novo mesto ptuj sarajevo tuzla zenica mostar banja luka bihac".split(" "));
const words=n=>nrm(n).replace(/(apple|google) pay/g," ").replace(/[^a-z0-9&]+/g," ").split(" ").filter(w=>w.length>1&&!/\d/.test(w)&&!GEN.has(w));
const mkey=n=>{const w=words(n);return!w.length?"":w[0].length>2?w[0]:w.slice(0,2).join(" ")};
function nice(n){const a=String(n||"").replace(/\s+/g," ").trim().split(" ");let i=0;while(i<a.length-1){const w=nrm(a[i]).replace(/[^a-z0-9*&]/g,"");if(!w||GEN.has(w)||/\d|\*/.test(w))i++;else break}
 return a.slice(i).filter(w=>!/^[\d:.\/\-*#,]+$/.test(w)&&!/^(EUR|BAM|KM|€)$/i.test(w)&&!(/:$/.test(w)&&GEN.has(nrm(w).replace(/[^a-z]/g,"")))).join(" ").slice(0,90)||String(n||"").trim().slice(0,90)}
const KW=[
["zdravlje",/lekarn|apotek|ljekarn|farmac|pharm|zdravstv|zdravnik|ambulant|poliklin|klinik|\bdent|zobo|optik|vzajemna|dopolnilno|fitx|fitnes|fitness|\bgym\b|telovadn/],
["pretplate",/claude|anthropic|openai|chatgpt|youtube|google play|google one|\bgoogle\b|apple\.com|apple com|icloud|itunes|playstation|\bpsn\b|xbox|nintendo|steam|netflix|spotify|disney|\bhbo|real.?debrid|use\.ai|audible|patreon|microsoft|adobe|prime video|canva|dropbox|\bvoyo\b|deezer/],
["izlasci",/restavr|restoran|gostil|gostion|kavarn|caff|\bcafe|kafe|kafic|\bbar\b|\bpub\b|picerij|pizz|burek|cevap|mc ?donald|burger|kfc|subway|wolt|glovo|bolt food|\bkino|cineplex|kolosej|bowling|hotel|booking|airbnb/],
["gorivo",/\bpetrol\b|\bomv\b|\bmol\b|shell|\beni\b|agip|lukoil|gazprom|hifa|energopetrol|bencin|benzin|crpalk|pumpa|\bnis\b|\bina\b|\bavia\b|esso|tankstel|\bbp\b|\bq8\b/],
["rezije",/elektro|energetik|energij|gen-i|\be3\b|vodovod|komunal|snaga|toplar|toplan|\bplin|\bgas\b|telekom|telecom|telemach|\ba1\b|\bt-?2\b|\bbob\b|m:?tel|eronet|internet|\brtv\b|najemnin|stanarin|kirij|upravnik|rezervni sklad|struj|smece|odvoz/],
["auto",/servis|vulkan|\bgume|pnevmat|tehnicni|tehnicki|registr|osigur|zavarov|parkir|parking|praonic|pralnic|amzs|\bdars\b|vinjet|cestnin|putarin|autocest|avtocest|\btoll|rezervni del|avtodel|autodel|\bglob[ae]\b|prekrs/],
["odjeca",/\bzara\b|h ?& ?m\b|\bhm\b|waikiki|deichmann|\bccc\b|reserved|pepco|new yorker|c ?& ?a\b|\bkik\b|takko|bershka|pull ?& ?bear|stradivarius|\bmango|hervis|intersport|decathlon|humanic|\bnike\b|adidas|obut|obuca|sportisimo/],
["kupovina",/amazon|amzn|\btemu|mimovrste|ikea|\bobi\b|merkur|\btedi\b|shein|aliexpress|ebay|\bemag|bauhaus|jysk|xxxlutz|lesnina|\bdm\b|muller|big ?bang|media ?markt|pohistv|namjestaj|namestaj/],
["hrana",/mercator|\bspar\b|interspar|eurospar|lidl|hofer|aldi|\btus\b|jager|eurospin|konzum|bingo|amko|\brobot\b|\bhood\b|market|pekar|mesnic|mesar|trgovin|kaufland|billa|penny|sadje|zelenjav|\bvoce|mlin|delikomat|selecta/]];
const NC=[{id:"kupovina",e:"🛍️",n:"Kupovina",l:0},{id:"pretplate",e:"📺",n:"Pretplate",l:0}];
function addCats(){const m=NC.filter(c=>!st.cats.some(x=>x.id===c.id));if(!m.length)return;st=Object.assign({},st,{cats:st.cats.filter(x=>x.id!=="ostalo").concat(m,st.cats.filter(x=>x.id==="ostalo"))});saveSt();try{drawApp()}catch(e){}}
// rep koji banka dopisuje svakom opisu (ime i adresa vlasnika računa) se uklanja
function comTail(ns){const c={};ns.forEach(n=>{const w=String(n||"").trim().split(/\s+/);for(let k=3;k<=Math.min(10,w.length);k++){const t=w.slice(-k).join(" ");c[t]=(c[t]||0)+1}});
 let best="",bn=0,bw=0;Object.keys(c).forEach(t=>{const v=c[t],wn=t.split(" ").length;if(v>=Math.max(3,ns.length*.25)&&(v>bn||v===bn&&wn>bw)){best=t;bn=v;bw=wn}});
 return best&&!KW.some(x=>x[1].test(" "+nrm(best)+" "))?best:""}
const cutT=(n,tl)=>{n=String(n||"").trim();return tl&&n.endsWith(tl)?n.slice(0,-tl.length).trim():n};
function rsPlan(){const tl=comTail(TX.map(t=>t.n)),out=[];TX.forEach(t=>{const n=t.n||"",cut=tl&&n.trim().endsWith(tl),n2=cut?nice(cutT(n,tl)):n,c2=t.c==="ostalo"||!st.cats.some(c=>c.id===t.c)?guess(n2):t.c;if(n2!==n||c2!==t.c)out.push({t:t,n:n2,c:c2})});return out}
function resort(){const p=rsPlan(),k=p.filter(x=>x.c!==x.t.c).length;p.forEach(x=>upsert(Object.assign({},x.t,{n:x.n,c:x.c})));SY="Sređeno: "+p.length+" troškova, "+k+" u novu kategoriju";drawApp()}
function guess(n,ov){const w=" "+words(n).join(" ")+" ",R=Object.assign({},st.rules||{},ov||{}),k=Object.keys(R).sort((a,b)=>b.length-a.length).find(k=>w.includes(" "+k+" "));let id=k?R[k]:"";
 if(!id){const f=" "+nrm(n).replace(/(apple|google) pay/g," ")+" ",x=KW.find(x=>x[1].test(f));id=x?x[0]:"ostalo"}return st.cats.some(c=>c.id===id)?id:"ostalo"}
// PDF izvod: redovi teksta -> transakcije (datum, cijeli opis iz više redova, iznos, trošak/uplata)
const MON={jan:1,feb:2,mar:3,apr:4,maj:5,may:5,jun:6,jul:7,avg:8,aug:8,sep:9,okt:10,oct:10,nov:11,dec:12};
const DRE=/(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)|(\d{1,2})[.\/-] ?(\d{1,2})[.\/-] ?(\d{4}|\d{2})(?!\d)|(\d{1,2})\.? ?([a-z]{3,9})\.?,? (\d{4})(?!\d)|\b([a-z]{3,9})\.? (\d{1,2}),? (\d{4})(?!\d)|(\d{1,2})\.(\d{1,2})\.(?!\d)/gi;
const MRE=/([-−–+]?) ?(?:€|eur|bam|km)? ?(\d{1,3}(?:[., ' ]\d{3})+|\d+)([.,])(\d{2})(?!\d)(?![.,]\d)(?! ?%)(-(?!\d))?/gi;
const mkD=(y,m,d)=>{y=+y;m=+m;d=+d;if(y<100)y+=2000;return m>=1&&m<=12&&d>=1&&d<=31&&y>1990&&y<2100?y+"-"+p2(m)+"-"+p2(d):""};
function dFrom(g,Y){if(g[1])return mkD(g[1],g[2],g[3]);if(g[4])return mkD(g[6],g[5],g[4]);
 if(g[7]){const m=MON[nrm(g[8]).slice(0,3)];return m?mkD(g[9],m,g[7]):""}if(g[10]){const m=MON[nrm(g[10]).slice(0,3)];return m?mkD(g[12],m,g[11]):""}
 return g[13]&&Y?mkD(Y,g[14],g[13]):""}
function tokL(l,Y){const d=[],m=[],t=[];
 l.c.forEach(c=>{const cw=c.w/Math.max(1,c.s.length);let s=c.s;
  s=s.replace(DRE,(...g)=>{const o=g[g.length-2],pc=c.s[o-1]||"",v=(g[13]?/[\d.,]/:/\d/).test(pc)?"":dFrom(g,Y);if(!v)return g[0];d.push({v,x:c.x+cw*o});return" ".repeat(g[0].length)});
  s=s.replace(MRE,(...g)=>{const o=g[g.length-2];if(/[\d.,']/.test(s[o-1]||""))return g[0];const v=parseFloat(g[2].replace(/\D/g,"")+"."+g[4]);m.push({v:(/[-−–]/.test(g[1])||g[5])?-v:v,x:c.x+cw*o,r:c.x+cw*(o+g[0].length)});return" ".repeat(g[0].length)});
  const tx=s.replace(/\s+/g," ").trim();if(/[a-zčćšžđ]{2,}/i.test(tx))t.push({s:tx,x:c.x,r:c.x+c.w})});
 return{d,m,t}}
const HK=[["d",/datum|date|valut/],["o",/breme|duguje|isplat|zaduz|teret|odliv|money out|paid out|debit|izdat|odhod/],["i",/dobro|potrazuje|uplat|priliv|money in|paid in|credit|odobr|prihod/],["b",/stanje|saldo|balance/],["a",/iznos|znesek|amount|promet|vrijednost|vrednost/],["n",/opis|namen|svrha|descri|naziv|prejemnik|primatelj|primalac|placnik|partner|detalj|podrob|merchant|payee|details|transakc/]];
const SUMR=/zacetno stanje|koncno stanje|novo stanje|prejsnje stanje|stanje na dan|pocetno stanje|zavrsno stanje|novi saldo|stari saldo|saldo na dan|skupaj|ukupno|\btotal|opening balance|closing balance/;
const FOOT=/stran \d|page \d|\bod \d+\b|izpisek|izvod|statement|\bracun\b.*\bsi\d|iban/;
function pdfLn(items,p){const its=items.filter(i=>i.str&&i.str.trim()).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width||0,h:Math.abs(i.transform[3])||Math.abs(i.transform[0])||8})).sort((a,b)=>b.y-a.y||a.x-b.x),L=[];
 its.forEach(i=>{const l=L[L.length-1];if(l&&Math.abs(l.y-i.y)<=Math.max(1.5,Math.min(l.h,i.h)*.45))l.its.push(i);else L.push({p,y:i.y,h:i.h,its:[i]})});
 L.forEach(l=>{l.its.sort((a,b)=>a.x-b.x);const c=[];l.its.forEach(i=>{const la=c[c.length-1],g=la?i.x-(la.x+la.w):99;if(la&&g<Math.max(2,l.h*.5)){la.s+=(g>l.h*.12&&!/\s$/.test(la.s)?" ":"")+i.s;la.w=i.x+i.w-la.x}else c.push(Object.assign({},i))});l.c=c});return L}
function parseSt(lines){const yc={};lines.forEach(l=>l.c.forEach(c=>(c.s.match(/\b20\d{2}\b/g)||[]).forEach(y=>{yc[y]=(yc[y]||0)+1})));
 const Y=Object.keys(yc).sort((a,b)=>yc[b]-yc[a])[0]||"";let H=null,cur=null;const R=[];
 lines.forEach(l=>{Object.assign(l,tokL(l,Y));const tx=nrm(l.t.map(t=>t.s).join(" "));
  const hk=l.t.map(t=>{const h=HK.find(h=>h[1].test(nrm(t.s)));return h?{k:h[0],x:t.x,r:t.r}:null}).filter(Boolean);
  if(!l.m.length&&new Set(hk.map(h=>h.k)).size>=2&&hk.some(h=>/[oiab]/.test(h.k))){H=hk.filter(h=>/[oiab]/.test(h.k));cur=null;return}
  if(l.d.length&&l.m.length&&!SUMR.test(tx)){cur={dt:l.d.sort((a,b)=>a.x-b.x)[0].v,m:l.m,t:l.t.map(t=>t.s),p:l.p,h:l.h,ly:l.y,n:0,H};R.push(cur);return}
  if(cur&&l.p===cur.p&&!l.m.length&&cur.n<4&&cur.ly-l.y<cur.h*2.8&&!SUMR.test(tx)&&!FOOT.test(tx)){cur.t.push(...l.t.map(t=>t.s));cur.n++;cur.ly=l.y}else cur=null});
 const O=[];let neg=0;
 R.forEach(r=>{const ms=r.m.slice().sort((a,b)=>a.x-b.x);let a=0,s=0,b=null,ax=null,k="u";
  if(r.H){ms.forEach(m=>{let bh=null,bd=1e12;r.H.forEach(h=>{const d=Math.max(0,h.x-m.r,m.x-h.r)*1e4+Math.abs(h.x+h.r-m.x-m.r);if(d<bd){bd=d;bh=h}});m.k=bh.k});
   const f=kk=>ms.find(m=>m.k===kk&&m.v);let x;
   if(x=f("o")){a=x.v;s=-1;k="o"}else if(x=f("i")){a=x.v;s=1;k="i"}else if(x=f("a")){a=x.v;k="a"}const bb=ms.find(m=>m.k==="b");if(bb)b=bb.v;if(x)ax=x.x}
  else{const nz=ms.filter(m=>m.v);if(ms.length>=2){b=ms[ms.length-1].v;const o=nz.find(m=>m!==ms[ms.length-1]);if(o){a=o.v;ax=o.x}}else if(nz.length){a=nz[0].v;ax=nz[0].x}}
  if(a<0){s=-1;neg=1}if(k==="o"||k==="i")a=Math.abs(a);
  if(a)O.push({dt:r.dt,n:nice(r.t.join(" ")),a:Math.abs(a),s,b,ax,k})});
 if(neg)O.forEach(o=>{if(!o.s&&o.k!=="o")o.s=1});
 // stanje (saldo) poslije svake transakcije otkriva da li je trošak ili uplata
 const U=O.filter(o=>!o.s&&o.b!=null);if(U.length>2){const near=(x,y)=>Math.abs(x-y)<.011;let up=0,dn=0;
  for(let i=1;i<O.length;i++){const p=O[i-1],c=O[i];if(p.b==null||c.b==null)continue;if(near(Math.abs(c.b-p.b),c.a))up++;if(near(Math.abs(p.b-c.b),p.a))dn++}
  const pairs=O.length-1;if(Math.max(up,dn)>=Math.max(2,pairs*.5))O.forEach((c,i)=>{if(c.s)return;const p=up>=dn?O[i-1]:O[i+1];if(p&&p.b!=null&&c.b!=null&&near(Math.abs(c.b-p.b),c.a))c.s=c.b-p.b<0?-1:1});
  const ex=O.filter(o=>o.s<0),inc=O.filter(o=>o.s>0),av=a=>a.reduce((s,o)=>s+o.ax,0)/a.length;
  if(ex.length&&inc.length&&Math.abs(av(ex)-av(inc))>20)O.forEach(o=>{if(!o.s&&o.ax!=null)o.s=Math.abs(o.ax-av(ex))<Math.abs(o.ax-av(inc))?-1:1})}
 return O.map(o=>({dt:o.dt,n:o.n,a:Math.round(o.a*100)/100,s:o.s}))}
function impV(){const I=sh.I,r=impRows(),on=r.filter(x=>x.on),co=c=>st.cats.map(k=>'<option value="'+k.id+'"'+(k.id===c?" selected":"")+'>'+esc(k.e+" "+k.n)+'</option>').join("");let h='<h2>Uvoz izvoda</h2>';
 if(I.pdf)h+='<div class="sm">Pročitano '+r.length+' transakcija. Kategorija je prepoznata po opisu. Gdje je pogrešna, promijeni je: zapamtiću to i za sljedeći uvoz.'+(r.some(x=>x.fix)?' <b>'+r.filter(x=>x.fix).length+' ranije uvezenih troškova bez imena biće popravljeno.</b>':'')+'</div>';
 else{const opt=sel=>I.head.map((x,i)=>'<option value="'+i+'"'+(i===sel?" selected":"")+'>'+esc(x||("Kolona "+(i+1)))+'</option>').join("");
  h+='<div class="sm">'+I.rows.length+' redova u fajlu. Provjeri kolone:</div><div class="lb"><span>Datum</span></div><select class="in" onchange="ic(\'di\',+this.value)">'+opt(I.di)+'</select><div class="lb"><span>Iznos</span></div><select class="in" onchange="ic(\'ai\',+this.value)">'+opt(I.ai)+'</select><div class="lb"><span>Opis</span></div><select class="in" onchange="ic(\'ni\',+this.value)">'+opt(I.ni)+'</select><label class="lim" style="margin-top:8px"><input type="checkbox" '+(I.neg?"checked":"")+' onchange="ic(\'neg\',this.checked)" style="width:22px;height:22px"><span class="gw">Troškovi su negativni iznosi (pozitivni su uplate)</span></label>'}
 h+='<div class="lb"><span>Za uvoz: '+on.length+' · '+fk(sum(on))+'</span></div><div class="ilist">'+(r.length?r.map(x=>'<div class="ir'+(x.on?"":" off")+'"><input type="checkbox"'+(x.on?" checked":"")+' onchange="tg('+x.k+',this.checked)" aria-label="Uvezi"><div class="gw"><div class="it">'+esc(x.n||"(bez opisa)")+'</div><div class="sm">'+esc(x.dt.slice(8)+"."+x.dt.slice(5,7)+".")+(x.fix?(x.s>0?' · uplata, briše pogrešno uvezen trošak':' · popravlja ranije uvezen trošak'):(x.s>0?' · uplata':'')+(x.dup?' · možda već postoji':''))+'</div><select class="cs" onchange="rc('+x.k+',this.value)" aria-label="Kategorija">'+co(x.c)+'</select></div><b class="am"'+(x.s>0?' style="color:var(--ok)"':'')+'>'+(x.s>0?"+":"")+fm(x.a)+'</b></div>').join(""):'<div class="ey">Nema transakcija.</div>')+'</div>';
 return h+'<button class="pb" onclick="doImp()"'+(on.length?"":" disabled")+'>Uvezi '+on.length+' troškova</button><button class="sb" onclick="openSet()">Nazad</button>'}
function impRows(){const I=sh.I,ex={},hasL=x=>/[a-zčćšžđ]{2,}/i.test(x||"");TX.forEach(t=>{const k=t.dt+"|"+(+t.a).toFixed(2);(ex[k]=ex[k]||[]).push(t)});
 const src=I.pdf?I.recs:I.rows.map(x=>{const v=pNum(x[I.ai]);return{dt:pDate(x[I.di]),n:String(x[I.ni]||""),a:Math.abs(v),s:v<0?-1:I.neg?1:0}}).filter(r=>r.dt&&r.a>0);
 if(I.tl===undefined)I.tl=comTail(src.map(r=>r.n));return src.map((r,k)=>{const n=nice(cutT(r.n,I.tl)),L=ex[r.dt+"|"+r.a.toFixed(2)]||[];let dup=false,fix=null;
  if(L.length){const o=L.shift();if(!hasL(o.n)&&hasL(n))fix=o.id;else dup=true}
  return{k:k,dt:r.dt,n:n,a:r.a,s:r.s,dup:dup,fix:fix,c:I.cc[k]||guess(n,I.ov),on:k in I.on?I.on[k]:fix?true:r.s<=0&&!dup}})}
function ic(f,v){const I=sh.I;I[f]=v;I.on={};I.cc={};I.tl=undefined;drawSh()}
function tg(k,v){sh.I.on[k]=v;drawSh()}
function rc(k,c){const x=impRows()[k],m=x?mkey(x.n):"";if(m){sh.I.ov[m]=c;delete sh.I.cc[k]}else sh.I.cc[k]=c;drawSh()}
async function doImp(){const I=sh.I,now=Date.now(),sel=impRows().filter(x=>x.on),add=[];let fx=0;
 if(Object.keys(I.ov).length){st=Object.assign({},st,{rules:Object.assign({},st.rules||{},I.ov)});saveSt()}
 sel.forEach((x,i)=>{if(x.fix){const o=TX.find(t=>t.id===x.fix);if(!o)return;fx++;if(x.s>0)remove(o.id);else upsert(Object.assign({},o,{n:x.n,c:x.c}))}else add.push({id:nid()+i,a:x.a,c:x.c,n:x.n,dt:x.dt,ts:now+i})});
 add.forEach(t=>TX.push(t));saveL();
 if(sel.length){ym=sel.map(t=>t.dt).sort().pop().slice(0,7)}sh=null;drawSh();SY="Uvezeno "+add.length+" troškova"+(fx?", popravljeno "+fx+" starih unosa":"");drawApp();
 if(COL){for(const t of add){try{await COL.doc(t.id).set(body(t))}catch(e){SY="Dio uvoza nije spremljen, provjeri internet";drawApp();break}}}}
async function impPdf(f){const lib=window.pdfjsLib;
 if(!lib){SY="Alat za PDF se još učitava ili nije dostupan. Probaj ponovo za par sekundi.";openSet();return}
 sh={k:"wait"};drawSh();
 try{try{lib.GlobalWorkerOptions.workerSrc=PDFW}catch(e){}
  const pdf=await lib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise,ln=[];
  for(let p=1;p<=pdf.numPages;p++){const tc=await(await pdf.getPage(p)).getTextContent();ln.push(...pdfLn(tc.items,p))}
  const recs=parseSt(ln);
  if(!recs.length){SY="U PDF-u nisam našao transakcije. Ako je izvod skeniran (slika), treba CSV ili PDF iz e-bankarstva.";openSet();return}
  sh={k:"imp",I:{pdf:1,recs:recs,ov:{},cc:{},on:{}}};drawSh()
 }catch(e){SY="PDF nije moguće pročitati"+(e&&e.name==="PasswordException"?" (zaključan je lozinkom)":"");openSet()}}
function autoC(v){if(sh.cm)return;const g=guess(v);if(g==="ostalo")return;sh.c=g;document.querySelectorAll(".pk .chip").forEach(b=>b.classList.toggle("on",b.dataset.c===g))}
const sure=b=>{if(b.dataset.s)return 1;b.dataset.s=1;b.textContent="Sigurno? Tapni opet";return 0};
function fgt(b){if(!sure(b))return;st=Object.assign({},st,{rules:{}});saveSt();openSet()}
function wipe(b){if(!sure(b))return;const ids=inM(ym).map(t=>t.id);ids.forEach(remove);SY="Obrisano "+ids.length+" troškova";openSet();drawApp()}
(()=>{const s=document.createElement("style");s.textContent='.ir{display:flex;gap:10px;align-items:flex-start;padding:10px 0}.ir+.ir{border-top:1px solid rgba(127,127,127,.22)}.ir.off{opacity:.45}.ir>input{flex:none;width:22px;height:22px;margin:2px 0 0;accent-color:var(--ac,#6d5efc)}.it{font-weight:700;font-size:14.5px;overflow-wrap:anywhere}.cs{display:block;margin-top:6px;min-height:36px;border:0;border-radius:10px;padding:6px 8px;background:rgba(127,127,127,.16);color:inherit;font:inherit;font-size:13.5px;font-weight:600;max-width:100%}.ilist{background:rgba(127,127,127,.08);border-radius:16px;padding:0 14px;margin-bottom:4px}.lk{border:0;background:none;color:var(--ac,#6d5efc);font:inherit;font-weight:700;padding:0}';document.head.appendChild(s)})();
addCats();
