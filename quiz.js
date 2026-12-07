const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const IC={"maison": "<svg class=\"ic\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M4 15 16 5l12 10M7 13v15h18V13\"/><path class=\"p\" d=\"M13 28v-8h6v8z\"/></svg>", "appart": "<svg class=\"ic\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M7 28V4h18v24M3 28h26M12 9h2M18 9h2M12 15h2M18 15h2\"/><path class=\"p\" d=\"M13 28v-7h6v7z\"/></svg>", "salon": "<svg class=\"ic\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M5 14v10h22V14M8 24v3M24 24v3M9 17V9h14v8\"/><path class=\"p\" d=\"M9 17h14v4H9z\"/></svg>", "dehors": "<svg class=\"ic\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M4 8h24v18H4zM8 26v3M24 26v3M22 13h3M22 18h3\"/><circle class=\"p\" cx=\"13\" cy=\"17\" r=\"5\"/></svg>", "tableau": "<svg class=\"ic\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 3h20v26H6zM10 8h12\"/><path class=\"p\" d=\"M17 12l-6 8h5l-1 6 6-8h-5z\"/></svg>", "video": "<svg class=\"ic\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M3 7h26v18H3z\"/><path class=\"p\" d=\"M13 11l8 5-8 5z\"/></svg>"};
const ic=p=>`<svg class="ic" viewBox="0 0 32 32" aria-hidden="true">${p}</svg>`;
IC.borne=ic('<path d="M8 29V5h12v24M5 29h18M20 13h3v10a2.5 2.5 0 0 0 5 0V11l-4-4"/><path class="p" d="M15 9l-5 8h4l-1 6 5-8h-4z"/>');
IC.toit=ic('<path d="M8 6h20l-4 18H4zM15 6l-4 18M22 6l-4 18M6 15h20M16 24v5M10 29h12"/><path class="p" d="M15 6h7l-2 9h-7z"/>');
const OI={'Une maison':IC.maison,'Un appartement':IC.appart,'Borne de recharge':IC.borne,'Panneaux solaires':IC.toit,'Chauffer ou rafraîchir':IC.salon,'Remplacer mon chauffage':IC.dehors,'Électricité ou entretien':IC.tableau};
/* Schémas des solutions */
const SOL=[
['Borne de recharge','b','Le plein se fait chez vous, pendant la nuit.',['Circuit dédié et protégé','Puissance adaptée à votre abonnement','Tableau contrôlé avant la pose']],
['Panneaux solaires','s','Votre toit produit, votre maison consomme.',['Étude de la toiture et de l\'orientation','Taille choisie selon votre consommation','Surplus injecté sur le réseau']],
['PAC air/eau','e','Chauffer la maison par vos radiateurs.',['Remplace une chaudière gaz ou fioul','Radiateurs à eau ou plancher chauffant','Peut aussi produire l\'eau chaude']],
['Clim 1 pièce',1,'Une pièce à rafraîchir ou chauffer.',['1 unité intérieure + 1 groupe extérieur','Idéal : salon ou grande chambre']],
['Clim 3 pièces',3,'Trois pièces, un seul groupe dehors.',['3 unités intérieures','Réglage indépendant par pièce']],
['Gainable','g','La clim invisible.',['Réseau caché dans les combles ou un faux plafond','Seules des grilles discrètes sont visibles','Demande de la place : à vérifier sur place']]];
const STEPS={
 borne:[['Vérifier','On contrôle votre tableau et la puissance disponible.'],['Poser','La borne se fixe près de votre place, sur un circuit dédié.'],['Recharger','Vous branchez le soir, la voiture est prête le matin.']],
 solaire:[['Capter','Les panneaux transforment la lumière en courant.'],['Transformer','L\'onduleur rend ce courant utilisable chez vous.'],['Consommer','La maison se sert d\'abord. Le surplus part sur le réseau.']],
 hiver:[['Capter','Le groupe extérieur prend la chaleur présente dans l\'air, même quand il fait froid.'],['Transporter','Le fluide la fait circuler jusqu\'à l\'intérieur par des liaisons isolées.'],['Diffuser','Chaque unité souffle l\'air chaud dans sa pièce, à la température que vous choisissez.']],
 ete:[['Absorber','L\'unité intérieure prend la chaleur en trop dans la pièce.'],['Évacuer','Le fluide l\'emporte vers l\'extérieur par des liaisons isolées.'],['Rejeter','Le groupe la relâche dehors : la pièce se rafraîchit.']],
 eau:[['Capter','L\'hélice aspire l\'air extérieur et en récupère les calories.'],['Monter en température','Le compresseur élève la température, le module la transmet à l\'eau.'],['Chauffer la maison','L\'eau chaude alimente radiateurs, plancher chauffant et ballon.']]};
const gp=(s,h,x='')=>`<g class="sc-p" data-s="${s}" ${x}>${h}</g>`;
const tx=(x,y,t,c='sc-lb',a='start')=>`<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${t}</text>`;
const pipe=(d,w)=>`<path d="${d}" class="sc-case"/><path d="${d}" class="sc-al${w?' sc-wa':''}"/><path d="${d}" class="sc-re" transform="translate(4 4)"/>`;
const air=(x,y,n=4,l=44)=>`<g class="sc-air">${Array.from({length:n},(_,j)=>`<path style="animation-delay:${-j*.45}s" d="M${x+j*(70/n)+6} ${y}q-7 ${l/4} 0 ${l/2}t0 ${l/2}"/>`).join('')}</g>`;
const split=(x,y)=>`<rect x="${x}" y="${y}" width="86" height="24" rx="8" class="sc-unit"/><path d="M${x+9} ${y+17}h58" class="sc-slot"/><circle cx="${x+76}" cy="${y+9}" r="2.6" class="sc-led"/>${air(x,y+28)}`;
const temp=(x,y,i)=>`<g class="sc-temp"><rect x="${x}" y="${y}" width="60" height="38" rx="10"/><text x="${x+30}" y="${y+14}" text-anchor="middle" class="sc-rn">${['Salon','Chambre','Bureau'][i]}</text><text x="${x+30}" y="${y+32}" text-anchor="middle" data-t="${i}">--°</text></g>`;
const rad=(x,y,w)=>`<g class="sc-rad"><rect x="${x}" y="${y}" width="${w}" height="30" rx="4"/>${Array.from({length:Math.floor(w/10)-1},(_,j)=>`<path d="M${x+10+j*10} ${y+4}v22"/>`).join('')}</g><g class="sc-heat">${[0,1,2].map(j=>`<path style="animation-delay:${-j*.7}s" d="M${x+10+j*(w/3)} ${y-5}q6-7 0-13t0-13"/>`).join('')}</g>`;
function sceneElec(k){
 const b=k=='b';
 const cable=d=>`<path d="${d}" class="sc-case"/><path d="${d}" class="sc-al"/>`;
 const jauge=(x,y,w,n)=>`<g class="sc-temp"><rect x="${x}" y="${y}" width="${w}" height="38" rx="10"/><text x="${x+w/2}" y="${y+14}" text-anchor="middle" class="sc-rn">${n}</text><text x="${x+w/2}" y="${y+32}" text-anchor="middle" data-v>--</text></g>`;
 let s=`<svg viewBox="0 0 640 440" role="img" aria-label="Schéma animé : ${b?'borne de recharge':'panneaux solaires'}"><defs><linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b?'#071a28':'#0F5266'}"/><stop offset="1" stop-color="${b?'#133a4c':'#2486a0'}"/></linearGradient></defs><rect width="640" height="440" rx="16" fill="url(#sc-sky)"/>`;
 s+=b?`<path d="M70 40a24 24 0 1 0 22 36 20 20 0 0 1-22-36Z" fill="#FFD966"/>${[[130,40],[190,28],[250,52],[470,36],[540,62],[600,30],[30,110]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#e8f6ff"/>`).join('')}`
  :`<g transform="translate(62 62)"><circle r="21" fill="#ffd25a"/><g class="sc-rays">${Array.from({length:10},(_,j)=>`<path d="M0-29v-11" transform="rotate(${j*36})"/>`).join('')}</g></g>`;
 s+='<rect y="390" width="640" height="50" fill="#08202e"/><path d="M0 390h640" stroke="#F2B705" stroke-width="3"/>';
 s+='<path d="M170 390V170H560V390Z" class="sc-wall"/><path d="M150 176 365 58 580 176" class="sc-roof"/>';
 s+='<rect x="172" y="282" width="386" height="106" class="sc-room sc-on"/><rect x="172" y="172" width="386" height="106" class="sc-room sc-on"/><path d="M170 280H560M365 170V280" class="sc-floor"/>';
 s+='<g class="sc-furn"><path d="M208 278v-34M208 262h92v16M214 262v-9h24v9"/><path d="M455 278v-24M520 278v-24M449 254h77M474 254v-16h28v16"/><path d="M300 384v-22h12v-12h60v12h12v22M312 362h60"/></g>';
 const tableau=`<rect x="500" y="300" width="38" height="52" rx="5" class="sc-unit"/><path d="M508 314h22M508 326h22M508 338h22" class="sc-slot"/>`+tx(519,372,'Tableau','sc-lb','middle');
 if(b){
  s+=gp(1,tableau);
  s+=gp(2,cable('M500 318H470V292H188V312H174')+'<rect x="146" y="294" width="28" height="50" rx="8" class="sc-unit"/><circle cx="160" cy="308" r="4" class="sc-led"/><path d="M162 316l-8 13h6l-2 9 8-13h-6z" fill="#F2B705"/>'+tx(164,280,'Borne','sc-lb','end'));
  s+=gp(3,cable('M150 344C144 374 132 360 124 362')+'<path d="M14 372v-18q2-8 12-9l16-24q3-4 9-4h42q6 0 10 5l16 22q12 3 12 12v16z" fill="#eef4f5"/><path d="M46 342l13-18h18v18zM84 342v-18h14l12 18z" fill="#0F5266"/><circle cx="42" cy="374" r="14" fill="#06202d" stroke="#eef4f5" stroke-width="4"/><circle cx="106" cy="374" r="14" fill="#06202d" stroke="#eef4f5" stroke-width="4"/>'+jauge(24,200,100,'Batterie')+'<rect x="34" y="244" width="80" height="9" rx="4.5" fill="#ffffff33"/><rect data-b x="34" y="244" width="16" height="9" rx="4.5" fill="#F2B705"/>'+tx(22,416,'Votre voiture'));
 }else{
  const pan=Array.from({length:4},(_,j)=>`<rect x="${26+j*50}" y="-17" width="46" height="17" rx="2" fill="#06202d" stroke="#8fd0e6" stroke-width="2"/>`).join('');
  s+=gp(1,`<g transform="translate(150 173) rotate(-28.76)">${pan}</g><g transform="translate(580 173) scale(-1 1) rotate(-28.76)">${pan}</g>`);
  s+=gp(2,cable('M230 130V318H252')+'<rect x="252" y="296" width="34" height="46" rx="6" class="sc-unit"/><path d="M260 322q4-10 9 0t9 0" class="sc-slot" fill="none"/><circle cx="278" cy="305" r="2.6" class="sc-led"/>'+tx(269,364,'Onduleur','sc-lb','middle'));
  s+=gp(3,cable('M286 318H500')+cable('M440 318V262H470')+cable('M538 326H606V250')+tableau+'<path d="M606 390V236M590 246h32M594 260h24" stroke="#eef4f5" stroke-width="4" fill="none"/>'+tx(630,222,'Réseau','sc-lb','end'));
  s+=jauge(20,250,92,'Production');
 }
 return s+'</svg>'}
function scene(k,mode){
 if(k=='b'||k=='s')return sceneElec(k);
 const n=typeof k=='number'?k:0, eau=k=='e', g=k=='g', hiver=mode=='hiver';
 const on=[eau||g||n>=1, eau||g||n>=2, eau||g||n>=3];
 let s=`<svg viewBox="0 0 640 440" role="img" aria-label="Schéma animé : ${eau?'pompe à chaleur air/eau':g?'climatisation gainable':n+' unité(s) intérieure(s)'}"><defs><linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hiver?'#102431':'#0F5266'}"/><stop offset="1" stop-color="${hiver?'#1c3b45':'#2486a0'}"/></linearGradient></defs><rect width="640" height="440" rx="16" fill="url(#sc-sky)"/>`;
 s+=hiver?`<g class="sc-snow">${Array.from({length:22},(_,j)=>`<circle cx="${(j*83)%630+5}" cy="${(j*37)%90}" r="${1.4+j%3*.7}" style="animation-delay:${-(j*.53)%7}s"/>`).join('')}</g>`
  :`<g transform="translate(62 62)"><circle r="19" fill="#ffd25a"/><g class="sc-rays">${Array.from({length:10},(_,j)=>`<path d="M0-27v-10" transform="rotate(${j*36})"/>`).join('')}</g></g>`;
 s+=tx(20,128,'Dehors')+tx(20,152,hiver?'−2 °C':'34 °C','sc-big');
 s+='<rect y="390" width="640" height="50" fill="#08202e"/><path d="M0 390h640" stroke="#F2B705" stroke-width="3"/><g class="sc-tree"><path d="M606 390v-46" stroke="#7a5a3a" stroke-width="6"/><circle cx="606" cy="326" r="24" fill="#6a9a3a"/><circle cx="592" cy="342" r="15" fill="#4b8329"/></g>';
 s+='<path d="M170 390V170H560V390Z" class="sc-wall"/><path d="M150 176 365 58 580 176" class="sc-roof"/><path d="M470 102V72h24v43" class="sc-roof" style="stroke-width:4"/>';
 /* pièces : 0 salon, 1 chambre, 2 bureau */
 const R=[[172,282,386,106],[172,172,191,106],[367,172,191,106]];
 R.forEach(([x,y,w,h],i)=>s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="sc-room${on[i]?' sc-on':''}"/>`);
 s+='<path d="M170 280H560M365 170V280" class="sc-floor"/>';
 s+='<g class="sc-furn"><path d="M262 384v-22h12v-12h74v12h12v22M274 362h74M312 350v12"/><path d="M506 384v-18M496 366h20l-4-16h-12z"/><path d="M208 278v-34M208 262h92v16M214 262v-9h24v9"/><path d="M455 278v-24M520 278v-24M449 254h77M474 254v-16h28v16"/></g>';
 s+='<g class="sc-win"><path d="M522 305h24v34h-24zM534 305v34"/><path d="M530 196h18v30h-18z"/></g>';
  /* groupe extérieur */
 s+=gp(eau||g||hiver?1:3,`<g class="sc-wind"><path d="M2 330h26M-4 351h30M4 372h22"/></g><rect x="34" y="318" width="102" height="66" rx="8" class="sc-out"/><circle cx="73" cy="351" r="26" fill="#0B2A3C"/><g transform="translate(73 351)"><g class="sc-fan">${[0,120,240].map(a=>`<path transform="rotate(${a})" d="M0 0C5-9 14-20 3-23-5-24-6-13 0 0Z"/>`).join('')}</g><circle r="4" fill="#fff"/></g><g stroke="#0F5266" stroke-width="3" stroke-linecap="round"><path d="M108 330h18M108 340h18M108 350h18M108 360h18M108 370h18"/></g><path d="M46 384v6M124 384v6" stroke="#eef4f5" stroke-width="5"/>`+tx(34,410,'Groupe extérieur'));
 if(n){
  const U=[[420,296],[212,182],[432,182]], P=['M136 336H182V290H430V296','M136 336H182V176H250V182','M136 336H182V174H470V182'];
  s+=gp(2,P.slice(0,n).map(d=>pipe(d)).join(''));
  s+=gp(hiver?3:1,U.slice(0,n).map(p=>split(...p)).join(''));
 }
 if(g){
  s+=gp(2,pipe('M136 336H182V166H300V146H326'));
  s+=gp(2,'<path d="M326 148H255V170M424 148H485V170M365 164V288H440" class="sc-duct"/><path d="M326 148H255V170M424 148H485V170M365 164V288H440" class="sc-ductf"/>');
  s+=gp(hiver?3:1,`<rect x="326" y="130" width="98" height="34" rx="6" class="sc-unit"/><path d="M338 140h50M338 148h50M338 156h50" class="sc-slot"/><circle cx="410" cy="140" r="3" class="sc-led"/>${[[255,171],[485,171],[440,284]].map(([x,y])=>`<rect x="${x-24}" y="${y}" width="48" height="7" rx="2" class="sc-grille"/>${air(x-38,y+12,4,40)}`).join('')}`);
  s+=tx(282,92,'Unité dans les combles','sc-lb','end');
 }
 if(eau){
  s+=gp(2,pipe('M136 336H194'));
  s+=gp(2,'<rect x="194" y="306" width="36" height="66" rx="6" class="sc-unit"/><circle cx="212" cy="324" r="7" fill="#0F5266"/><path d="M204 344h16M204 354h16" class="sc-slot"/><circle cx="212" cy="364" r="2.6" class="sc-led"/>'+tx(188,410,'Module'));
  s+=gp(3,pipe('M230 322H242',1)+'<rect x="242" y="308" width="30" height="76" rx="13" class="sc-tank"/><rect x="246" y="344" width="22" height="36" rx="9" class="sc-water"/>'+pipe('M230 336H236V294H376V366H404',1)+pipe('M236 294V240H330V248',1)+pipe('M376 294V240H410V248',1)+'<path d="M200 386H540" class="sc-ufh"/>'+rad(404,352,80)+rad(306,248,54)+rad(386,248,54)+tx(250,428,'Ballon'));
 }
 s+=temp(300,304,0)+temp(300,194,1)+temp(369,194,2);
 return s+'</svg>'}
let cur=0,mode='hiver',step=0,timer,tick,seen=true;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function count(){
 cancelAnimationFrame(tick);
 const k=SOL[cur][1];
 if(k=='b'){const t0=performance.now();const run=t=>{const v=Math.round(reduce?80:20+80*Math.min(1,Math.max(0,(t-t0)%19000/16000)));document.querySelectorAll('#svg [data-v]').forEach(e=>e.textContent=v+' %');document.querySelectorAll('#svg [data-b]').forEach(e=>e.setAttribute('width',v*.8));if(!reduce&&seen)tick=requestAnimationFrame(run)};return run(t0)}
 if(k=='s'){const t0=performance.now();const run=t=>{const p=reduce?1:Math.min(1,Math.max(0,(t-t0)/4200));document.querySelectorAll('#svg [data-v]').forEach(e=>e.textContent=(3.2*p).toFixed(1).replace('.',',')+' kW');if(p<1)tick=requestAnimationFrame(run)};return run(t0)}
 const from=mode=='hiver'?14:31, to=mode=='hiver'?21:23, t0=performance.now();
 const run=t=>{const p=reduce?1:Math.min(1,Math.max(0,(t-t0)/4200));document.querySelectorAll('#svg [data-t]').forEach(e=>{const i=+e.dataset.t,act=typeof k!='number'||i<k;e.textContent=Math.round(act?from+(to-from)*p:from)+'°'});if(p<1)tick=requestAnimationFrame(run)};
 run(t0)}
function setStep(j){step=j;$('#svg').dataset.step=j+1;document.querySelectorAll('#txt .sc-st').forEach((b,i)=>b.setAttribute('aria-current',i==j))}
function auto(){clearInterval(timer);if(!reduce&&seen)timer=setInterval(()=>setStep((step+1)%3),10000);$('#svg').classList.toggle('sc-auto',!!(!reduce&&seen))}
function show(i){
 cur=i;const[nm,k,d,l]=SOL[i];if(k=='e')mode='hiver';
 const elec=k=='b'||k=='s';
 const st=STEPS[k=='b'?'borne':k=='s'?'solaire':k=='e'?'eau':mode];
 $('#svg').className='scene sc-'+mode;$('#svg').innerHTML=scene(k,mode)+'<p class="sc-leg">'+(elec?'<span><i style="background:#F2B705"></i>Courant</span><span>Schéma de principe, valeurs d\'illustration</span>':'<span><i class="sc-i1"></i>Aller</span><span><i class="sc-i2"></i>Retour</span><span>Schéma de principe, températures d\'illustration</span>')+'</p>';
 $('#txt').innerHTML=`<h3>${nm}</h3><p>${d}</p><div class="sc-mode" role="group" aria-label="Saison" ${elec?'hidden':''}>${[['hiver','Hiver : chauffer'],['ete','Été : rafraîchir']].map(([m,t])=>`<button type="button" data-m="${m}" aria-pressed="${m==mode}" ${k=='e'&&m=='ete'?'disabled':''}>${t}</button>`).join('')}</div><div class="sc-steps">${st.map(([a,b],j)=>`<button type="button" class="sc-st"><em>${j+1}</em><span><strong>${a}</strong><small>${b}</small></span><u></u></button>`).join('')}</div><div class="sc-chips">${l.map(x=>`<span>${x}</span>`).join('')}</div>`;
 [...$('#tabs').children].forEach((b,j)=>b.setAttribute('aria-selected',i==j));
 document.querySelectorAll('#txt [data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;show(cur)});
 document.querySelectorAll('#txt .sc-st').forEach((b,j)=>b.onclick=()=>{setStep(j);clearInterval(timer);$('#svg').classList.remove('sc-auto')});
 document.querySelectorAll('#svg .sc-p').forEach(e=>e.onclick=()=>document.querySelectorAll('#txt .sc-st')[e.dataset.s-1].click());
 setStep(0);auto();count()}
SOL.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s[0];b.role='tab';b.onclick=()=>show(i);$('#tabs').append(b)});show(0);
if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{const was=seen;seen=e.isIntersecting;$('#svg').classList.toggle('sc-off',!seen);if(seen&&!was){setStep(0);auto();count()}else if(!seen){clearInterval(timer);cancelAnimationFrame(tick)}},{threshold:.15}).observe($('#svg'));

/* Quiz */
const A={},P={};
const borne=()=>A.besoin=='Borne de recharge', pv=()=>A.besoin=='Panneaux solaires';
const heat=()=>A.besoin=='Chauffer ou rafraîchir'||A.besoin=='Remplacer mon chauffage';
const autre=()=>A.besoin=='Électricité ou entretien';
const apt=()=>A.logement=='Un appartement';
const Q=[
 {k:'besoin',q:'Votre projet ?',o:['Borne de recharge','Panneaux solaires','Chauffer ou rafraîchir','Remplacer mon chauffage','Électricité ou entretien']},
 {k:'logement',q:'Vous habitez…',o:['Une maison','Un appartement']},
 {k:'statut',q:'Vous êtes…',o:['Propriétaire','Locataire']},
 {k:'place',q:'Où se gare la voiture ?',if:borne,o:['Garage fermé','Cour ou allée','Parking de copropriété','Dans la rue']},
 {k:'toit',q:'Votre toit est orienté…',if:pv,o:['Sud','Est ou Ouest','Nord','Je ne sais pas']},
 {k:'exterieur',q:'Où poser le groupe extérieur ?',h:'La contrainte n°1 en appartement.',if:()=>heat()&&apt(),o:['Jardin ou terrasse','Balcon','Façade ou toiture','Aucun emplacement','Je ne sais pas']},
 {k:'copro',q:'Accord de la copropriété ?',if:()=>heat()&&apt(),o:['Oui, obtenu','Pas encore demandé','Refusé','Je ne sais pas']},
 {k:'chauffage',q:'Votre chauffage actuel ?',if:heat,o:['Radiateurs à eau (gaz, fioul)','Plancher chauffant à eau','Radiateurs électriques','Autre ou je ne sais pas']},
 {k:'travail',q:'Il vous faut…',if:autre,o:['Tableau ou mise aux normes','Un dépannage','L\'entretien d\'un équipement']},
 {k:'delai',q:'Pour quand ?',o:['Dès que possible','Dans 1 à 3 mois','Avant l\'été','Je me renseigne']},
 {t:'photos'},{t:'contact'}];
const photos=()=>borne()?[['tableau','Votre tableau électrique',IC.tableau],['place','L\'endroit où se gare la voiture',IC.borne]]
 :pv()?[['toit','Votre toiture',IC.toit],['tableau','Votre tableau électrique',IC.tableau]]
 :autre()?[['tableau','Le tableau ou l\'équipement',IC.tableau],['piece','L\'endroit concerné',IC.salon]]
 :[['piece','La pièce à équiper',IC.salon],['dehors','L\'emplacement extérieur',IC.dehors],['tableau','Votre tableau électrique',IC.tableau]];
let i=0;
const list=()=>Q.filter(q=>!q.if||q.if());
function render(){
 const L=list(),q=L[i],B=$('#box');
 let h=`<div class="bar"><i style="width:${(i+1)/(L.length+1)*100}%"></i></div>`;
 if(q.o){h+=`<h3>${q.q}</h3>${q.h?`<p class="hint">${q.h}</p>`:''}`+q.o.map(o=>`<button class="opt${A[q.k]==o?' on':''}">${OI[o]||''}${o}</button>`).join('')}
 if(q.t=='photos'){h+='<h3>Montrez-nous chez vous</h3><p class="hint">Au moins 1 photo. C\'est ce qui rend notre réponse précise.</p>'+photos().map(([k,n,e])=>`<label class="up"><span class="th" ${P[k]?`style="background-image:url(${P[k]})"`:''}>${P[k]?'':e}</span><span><b>${n}</b><small>${P[k]?'Ajoutée ✔ (toucher pour changer)':'Prendre ou choisir une photo'}</small></span><input type="file" accept="image/*" data-k="${k}"></label>`).join('')}
 if(q.t=='contact'){const f=(k,p,t='text',c)=>`<input type="${t}" name="${k}" placeholder="${p}" autocomplete="${c}" value="${esc(A[k])}" required>`;
  h+=`<h3>Où envoyer votre réponse ?</h3><form id="f"><div class="two">${f('prenom','Prénom','text','given-name')}${f('nom','Nom','text','family-name')}</div>${f('adresse','Adresse','text','street-address')}<div class="two">${f('tel','Téléphone','tel','tel')}${f('email','E-mail','email','email')}</div><label class="chk"><input type="checkbox" required> J'accepte d'être recontacté au sujet de mon projet.</label><div class="nav"><button type="button" class="back">← Retour</button><button class="btn">Voir mon résultat</button></div></form>`}
 else h+=`<div class="nav">${i?'<button class="back">← Retour</button>':'<span></span>'}${q.t?`<button class="btn" id="next" ${Object.keys(P).length?'':'disabled'}>Continuer</button>`:''}</div>`;
 B.innerHTML=h;
 B.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{A[q.k]=b.textContent;go(1)});
 B.querySelectorAll('input[type=file]').forEach(n=>n.onchange=()=>{if(n.files[0]){if(P[n.dataset.k])URL.revokeObjectURL(P[n.dataset.k]);P[n.dataset.k]=URL.createObjectURL(n.files[0]);render()}});
 const bk=B.querySelector('.back');if(bk)bk.onclick=()=>{save();go(-1)};
 const nx=$('#next');if(nx)nx.onclick=()=>go(1);
 const f=$('#f');if(f)f.onsubmit=e=>{e.preventDefault();save();result()};
}
function reveal(){const t=$('#box').getBoundingClientRect().top;if(t<96)scrollBy({top:t-104,behavior:'smooth'})}
function save(){const f=$('#f');if(f)new FormData(f).forEach((v,k)=>A[k]=v.trim())}
function go(d){i=Math.max(0,Math.min(list().length-1,i+d));render();reveal()}
function verdict(){
 const v=[],eau=/eau|Plancher/.test(A.chauffage||'');
 let sol='Climatisation réversible (air/air)';
 if(borne())sol='Borne de recharge à domicile';
 else if(pv())sol='Panneaux photovoltaïques';
 else if(autre())sol=A.travail;
 else if(A.besoin=='Remplacer mon chauffage'&&!apt()&&eau)sol='Pompe à chaleur air/eau';
 if(A.place=='Dans la rue')v.push(['no','Sans place privée, une borne à domicile n\'est pas posable.']);
 else if(A.exterieur=='Aucun emplacement')v.push(['no','Sans emplacement extérieur, un système classique n\'est pas posable. Seule une étude peut dire s\'il existe une alternative.']);
 else v.push(['',`${autre()?'Demande notée':'Piste adaptée'} : <b>${sol}</b>`]);
 if(borne()&&(A.place=='Parking de copropriété'||apt()))v.push(['w1','En copropriété : une demande au syndic est à prévoir. La prime Advenir peut s\'appliquer.']);
 if(pv()&&apt())v.push(['w1','En appartement, la toiture appartient à la copropriété : un vote est nécessaire.']);
 if(A.toit=='Nord')v.push(['w1','Une toiture plein nord produit peu : à étudier avant d\'aller plus loin.']);
 if(heat()&&eau&&apt())v.push(['w1','PAC air/eau rarement possible en appartement : on privilégie l\'air/air.']);
 if(A.chauffage=='Radiateurs électriques')v.push(['w1','Sans réseau d\'eau, la PAC air/eau demanderait de gros travaux : l\'air/air est plus logique.']);
 if(A.copro=='Refusé')v.push(['no','La copropriété a refusé : le groupe extérieur ne peut pas être posé en l\'état.']);
 else if(heat()&&apt()&&A.copro!='Oui, obtenu')v.push(['w1','À obtenir : accord de la copropriété et déclaration préalable en mairie.']);
 if(A.statut=='Locataire'&&!autre())v.push(['w1','Prévenez votre propriétaire : son accord est à prévoir avant les travaux.']);
 return{v,sol}}
function result(){
 const{v,sol}=verdict(),bad=v.some(x=>x[0]=='no'),warn=v.filter(x=>x[0]=='w1').length;
 const hot=!bad&&A.statut=='Propriétaire'&&A.delai!='Je me renseigne';
 const dot=c=>`<i class="dot" style="background:${c}"></i>`;const tag=bad?dot('#d6453d')+'Bloquant':hot&&warn<2?dot('#7fd15a')+'Prioritaire':dot('#e8a317')+'À qualifier';
 const rows=[['Contact',`${A.prenom} ${A.nom}`],['Téléphone',A.tel],['E-mail',A.email],['Adresse',A.adresse],['Logement',`${A.logement}, ${A.statut}`],['Projet',A.besoin],...[['Stationnement',A.place],['Toiture',A.toit],['Extérieur',A.exterieur],['Copropriété',A.copro],['Chauffage',A.chauffage],['Demande',A.travail]].filter(r=>r[1]),['Piste',bad?'À étudier':sol],['Délai',A.delai]];
 $('#box').innerHTML=`<h3>${esc(A.prenom)}, voici votre résultat</h3><p class="hint">Première orientation, à confirmer lors d'une visite.</p>${v.map(x=>`<div class="v ${x[0]}">${x[1]}</div>`).join('')}<div class="nav"><button class="back" id="re">↺ Recommencer</button><button class="btn s" id="see" style="background:var(--n);color:#fff">Démo : voir la fiche reçue</button></div><div class="lead" id="lead" hidden><h4><span>Nouvelle demande</span><span>${tag}</span></h4><dl>${rows.map(r=>`<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl><div class="ph">${Object.values(P).map(u=>`<img src="${u}" alt="Photo envoyée">`).join('')}</div></div>`;
 $('#see').onclick=()=>{$('#lead').hidden=false;$('#lead').scrollIntoView({block:'nearest'})};
 $('#re').onclick=()=>{for(const k in A)delete A[k];for(const k in P)delete P[k];i=0;render()};
 reveal()}
render();
