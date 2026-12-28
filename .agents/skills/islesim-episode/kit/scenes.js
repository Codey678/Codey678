/* ============================================================
   EPISODE CONFIG — edit this block to make a new episode.
   Everything below it is the reusable engine.
   ============================================================ */
const EP = {
  /* --- packaging --- */
  speciesPlural : 'GOATS',          // appears in the title card + HUD label
  spanLabel     : '5,000,000 YEARS',
  hookKicker    : 'THIS ONE REALLY HAPPENED.',

  /* --- beat 1: the stranding --- */
  founders : [ {name:'BARNABY', sub:'founder 01', coat:'#5E4B36'},
               {name:'BRISA',   sub:'founder 02', coat:'#EFE0BC'} ],
  beat1    : 'One storm. One raft of torn reeds. Two goats who should have drowned.',

  /* --- beat 2: the paradise boom --- */
  zones    : ['NORTH MEADOW','RIVER FLATS','SOUTH CLIFFS'],
  beat2    : 'No wolves. No lynx. No eagles. For the first time in their lineage, nothing is hunting them.',
  popPeak  : 1400,

  /* --- beat 3: the crunch --- */
  beat3    : 'They eat the island down to bare rock. Now every extra kilo is a death sentence.',
  popCrash : 310,
  weightKg : [64, 57],              // avg weight start -> end of the crunch

  /* --- beat 4: anatomical mutations (time in sec, label, headline) --- */
  mutTitle : 'THE BODY BREAKS ITS OWN RULES',
  mutations: [ [3.0,'Mutation 01','SHOULDER HEIGHT &minus;60%'],
               [6.2,'Mutation 02','LEGS FUSE &middot; SPEED LOST'],
               [9.4,'Mutation 03','EYES ROTATE FORWARD'],
               [12.4,'Mutation 04','INCISORS NEVER STOP GROWING'] ],
  heightCm : [78, 46],              // shoulder height start -> end
  popFinal : 3100,

  /* --- beat 5: the real-world reveal --- */
  realName : 'MYOTRAGUS BALEARICUS',
  mapLabels: ['MALLORCA','MENORCA'],
  mapRegion: 'BALEARIC ISLANDS, SPAIN',
  mapSource: 'Source: Myotragus, Wikipedia',
  facts    : [ 'It grew like a crocodile &mdash; not a mammal.',
               'Bone tissue found only in cold-blooded reptiles.',
               'It stopped growing whenever food ran out.',
               'It did not finish growing until age 12.' ],
  citation : 'K&Ouml;HLER &amp; MOY&Agrave;-SOL&Agrave;, PNAS 2009 &middot; DOI 10.1073/pnas.0813385106',

  /* --- beat 6: human arrival + CTA --- */
  extinct  : 'EXTINCT &middot; 3RD MILLENNIUM BC',
  ctaBig   : 'WHICH TWO ANIMALS NEXT?',
  ctaSmall : 'TELL ME IN THE COMMENTS',

  /* --- island look --- */
  seed     : 20261210,              // change for a differently-shaped island
  treeCount: 74
};

/* ===== colour utils ===== */
function hx2rgb(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function mix(a,b,t){const A=hx2rgb(a),B=hx2rgb(b);t=clamp(t,0,1);
  return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')}

const SEED=EP.seed;
const L=islandLayers(SEED);
const TR=trees(L,SEED+7,EP.treeCount);
const TREE_GREEN=TR.map(t=>treeSVG(t,false)).join('');
const TREE_DEAD =TR.map(t=>treeSVG(t,true)).join('');

/* sky + sea + island, dry = 0..1 browning */
function island(dry,opts){
  opts=opts||{};
  const gl=mix('#A7D45E','#C9B477',dry), gm=mix('#86BE4A','#B6A068',dry), gd=mix('#67A03C','#9C8657',dry);
  const sand=mix('#F2DCA4','#EBD59C',dry);
  const sky1=opts.sky1||'#FFE2B8', sky2=opts.sky2||'#BCE6F2', sky3=opts.sky3||'#7FD3E8';
  return `<svg viewBox="0 0 1920 1080">
   <defs>
     <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
       <stop offset="0%" stop-color="${sky1}"/><stop offset="48%" stop-color="${sky2}"/><stop offset="100%" stop-color="${sky3}"/></linearGradient>
     <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
       <stop offset="0%" stop-color="#3EB6D4"/><stop offset="100%" stop-color="#1C7CA6"/></linearGradient>
   </defs>
   <rect width="1920" height="1080" fill="url(#sky)"/>
   <rect y="384" width="1920" height="696" fill="url(#sea)"/>
   <ellipse cx="1560" cy="186" rx="96" ry="96" fill="#FFF3C9" opacity=".85"/>
   <ellipse cx="1560" cy="186" rx="140" ry="140" fill="#FFF3C9" opacity=".22"/>
   <polygon points="${poly(L.shallow)}" fill="#67CFE0" opacity=".92"/>
   <polygon points="${poly(L.surf)}" fill="#C9F0F5" opacity=".95"/>
   <polygon points="${poly(L.sand)}" fill="${sand}"/>
   <polygon points="${poly(L.grass)}" fill="${gl}"/>
   <polygon points="${poly(L.grassDk)}" fill="${gm}"/>
   <polygon points="${poly(L.rock)}" fill="${mix('#BCA98D','#A89474',dry)}"/>
   <polygon points="${poly(scalePts(L.rock,ISL.cx,ISL.cy,.62,-26))}" fill="${mix('#D4C4A8','#BFAC8C',dry)}"/>
   ${opts.zones||''}
   <g opacity="${(1-dry*.25).toFixed(2)}">${dry>.5?TREE_DEAD:TREE_GREEN}</g>
   ${opts.extra||''}
  </svg>`;
}
function cam(scale,dx,dy,inner){
  return `<div style="position:absolute;inset:0;transform:translate(${dx||0}px,${dy||0}px) scale(${scale});transform-origin:50% 56%">${inner}</div>`;
}
/* HUD pieces */
function chips(year,pop,extraLab,extraVal,extraUnit){
  return `<div style="position:absolute;left:62px;top:56px;display:flex;gap:24px;align-items:flex-start">
   <div class="chip" style="position:relative;left:auto;top:auto"><div class="lab">Year</div><div class="val">${fmt(year)}</div></div>
   <div class="chip" style="position:relative;left:auto;top:auto"><div class="lab">Goats</div><div class="val">${fmt(pop)}</div></div></div>
   ${extraLab?`<div class="chip" style="right:62px;top:56px;text-align:right"><div class="lab">${extraLab}</div><div class="val">${extraVal}<span class="u"> ${extraUnit||''}</span></div></div>`:''}`;
}
function meter(pct,label){
  return `<div id="meterWrap"><div class="mlab">${label||'Weird-o-meter'}</div>
   <div class="mtrack"><div class="mfill" style="width:${clamp(pct,0,100).toFixed(1)}%"></div>
   <div class="mpct">${Math.round(pct)}%</div></div></div>`;
}
function lower(k,t,op){
  return `<div class="lower" style="opacity:${op.toFixed(2)};transform:translateY(${((1-op)*26).toFixed(1)}px)">
    <div class="k">${k}</div><div class="t">${t}</div></div>`;
}
function tag(x,y,name,sub){
  return `<div class="call" style="left:${x}px;top:${y}px"><div class="n">${sub}</div><div class="d">${name}</div></div>`;
}
/* scattered herd */
function herd(n,seed,k,dry){
  const r=mulberry(seed);let out='',c=0,g=0;
  while(c<n&&g++<n*40){
    const x=ISL.cx+(r()-.5)*ISL.rx*1.55, y=ISL.cy+(r()-.5)*ISL.ry*1.6;
    if(!inPoly(x,y,L.grass))continue;
    const s=(.17+r()*.10)*(1-k*.22);
    out+=`<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${s.toFixed(3)})">${goatAt(k, r()<.5?'#6F563B':'#A8875D')}</g>`;
    c++;
  }
  return out;
}
const HERD={};
function herdC(n,seed,k){const key=n+'_'+seed+'_'+k.toFixed(2);if(!HERD[key])HERD[key]=herd(n,seed,k);return HERD[key]}

/* ================= SCENES ================= */
const SCENES=[];

/* 1 — HOOK 10s */
SCENES.push({id:'01_hook',dur:10,html(t){
  const z=1.06+t*0.030;
  const fade=ease(t/1.0);
  const a1=ease((t-0.8)/0.7), a2=ease((t-1.6)/0.7), a3=ease((t-2.6)/0.7);
  const a4=ease((t-6.2)/0.8);
  return cam(z,0,0,island(0,{sky1:'#FFD9A8',sky2:'#CDE9F0',sky3:'#86D6E8'}))
   +`<div class="vig"></div>
   <div style="position:absolute;inset:0;background:#06202A;opacity:${(1-fade).toFixed(2)}"></div>
   <div style="position:absolute;left:0;right:0;top:206px;text-align:center">
     <div class="ttl xs" style="font-size:54px;letter-spacing:.06em;opacity:${a1.toFixed(2)};transform:translateY(${((1-a1)*20).toFixed(0)}px)">WHAT HAPPENS WHEN</div>
     <div class="ttl amber" style="font-size:188px;margin-top:2px;opacity:${a2.toFixed(2)};transform:scale(${(0.92+a2*0.08).toFixed(3)})">2 ${EP.speciesPlural}</div>
     <div class="ttl xs" style="font-size:50px;letter-spacing:.05em;opacity:${a3.toFixed(2)}">ARE LEFT ON AN ISLAND FOR</div>
     <div class="ttl" style="font-size:150px;margin-top:4px;opacity:${a3.toFixed(2)};transform:scale(${(0.94+a3*0.06).toFixed(3)})">${EP.spanLabel}?</div>
   </div>
   <div style="position:absolute;left:0;right:0;bottom:120px;text-align:center;opacity:${a4.toFixed(2)}">
     <div class="ttl xs cyanT" style="font-size:44px;letter-spacing:.14em">${EP.hookKicker}</div>
   </div>`;
}});

/* 2 — STRANDING 12s */
SCENES.push({id:'02_stranding',dur:12,html(t){
  const z=1.22-ease(t/6)*0.10;
  const hud=ease((t-1.2)/0.9);
  const gx=lerp(1290,1130,easeOut((t-0.3)/4.2)), gx2=lerp(1360,1206,easeOut((t-0.9)/4.2));
  const gy=ISL.cy+96;
  const boat=`<g opacity="${(1-ease((t-2.2)/2)).toFixed(2)}" transform="translate(${lerp(1560,1400,easeOut(t/3)).toFixed(0)},${(gy+34)})">
     <ellipse cx="0" cy="0" rx="72" ry="13" fill="#7B5E3A"/><ellipse cx="0" cy="-5" rx="64" ry="9" fill="#9A7B52"/></g>`;
  const g1=`<g transform="translate(${gx.toFixed(0)},${gy}) scale(.46)">${goatAt(0,EP.founders[0].coat)}</g>`;
  const g2=`<g transform="translate(${gx2.toFixed(0)},${(gy+16)}) scale(.42)">${goatAt(0,EP.founders[1].coat)}</g>`;
  const tg=ease((t-4.6)/0.8);
  return cam(z,0,30,island(0,{extra:boat+g1+g2}))
   +`<div class="vig"></div>
   <div style="opacity:${hud.toFixed(2)}">${chips(0,2,'Predators','0','')}${meter(0)}</div>
   <div style="opacity:${tg.toFixed(2)}">
     ${tag(806,604,EP.founders[0].name,EP.founders[0].sub)}
     ${tag(1358,706,EP.founders[1].name,EP.founders[1].sub)}
   </div>
   ${lower('Beat 01 · The Stranding',EP.beat1,ease((t-6.0)/1.0))}`;
}});

/* 3 — PARADISE BOOM 16s */
SCENES.push({id:'03_boom',dur:16,html(t){
  const p=easeOut(t/11);
  const year=lerp(0,100,p), pop=lerp(2,EP.popPeak,p*p*0.86+p*0.14);
  const z=1.15-p*0.08;
  const nh=Math.round(lerp(0,46,p));
  const zi=ease((t-7.0)/1.4);
  const zones=zi>0?`<g opacity="${(zi*.55).toFixed(2)}">
     <ellipse cx="640" cy="560" rx="236" ry="126" fill="#FFC73F"/>
     <ellipse cx="1010" cy="612" rx="214" ry="120" fill="#64E3B8"/>
     <ellipse cx="1370" cy="576" rx="222" ry="118" fill="#B98CE0"/></g>`:'';
  const zl=zi>0?`<div style="opacity:${zi.toFixed(2)}">
     <div class="ttl xs" style="position:absolute;left:470px;top:530px;font-size:40px">${EP.zones[0]}</div>
     <div class="ttl xs" style="position:absolute;left:862px;top:584px;font-size:40px">${EP.zones[1]}</div>
     <div class="ttl xs" style="position:absolute;left:1212px;top:548px;font-size:40px">${EP.zones[2]}</div></div>`:'';
  return cam(z,0,20,island(0,{zones,extra:herdC(nh,99,0)}))
   +`<div class="vig"></div>${chips(year,pop,'Predators','0','')}${meter(lerp(0,9,p))}${zl}
   ${lower('Beat 02 · The Paradise Boom',EP.beat2,ease((t-2.2)/1.0))}`;
}});

/* 4 — RESOURCE CRISIS 14s */
SCENES.push({id:'04_crisis',dur:14,html(t){
  const p=easeOut(t/10);
  const dry=ease((t-1.0)/5.5);
  const year=lerp(100,10000,p*p);
  const pop=t<3?lerp(EP.popPeak,EP.popPeak*1.06,t/3):lerp(EP.popPeak*1.06,EP.popCrash,ease((t-3)/7));
  const nh=Math.round(lerp(46,13,ease((t-3)/7)));
  const food=lerp(96,11,dry);
  return cam(1.04,0,16,island(dry,{extra:herdC(nh,99,0)}))
   +`<div class="vig"></div>${chips(year,pop,'Avg weight',Math.round(lerp(EP.weightKg[0],EP.weightKg[1],p)),'kg')}
   ${meter(lerp(9,24,p))}
   <div class="chip sm" style="left:62px;top:214px;width:420px">
     <div class="lab">Food available</div>
     <div class="mtrack" style="height:34px;margin-top:9px">
       <div class="mfill" style="width:${food.toFixed(0)}%;background:linear-gradient(90deg,#FF6B4A,#FFD23F)"></div>
       <div class="mpct" style="font-size:22px;-webkit-text-stroke:5px rgba(5,22,28,.9)">${Math.round(food)}%</div></div></div>
   ${lower('Beat 03 · The Crunch',EP.beat3,ease((t-2.4)/1.0))}`;
}});

/* 5 — MUTATIONS 20s */
SCENES.push({id:'05_mutate',dur:20,html(t){
  const p=easeOut(t/15.5);
  const k=ease(t/15.0);
  const year=Math.round(lerp(10000,5000000,p*p));
  const mpct=lerp(24,100,ease(t/15.2));
  const hit=t>15.0;
  const fl=hit?Math.max(0,1-(t-15.0)/0.55):0;
  const beats=EP.mutations.map(m=>[m[0],m[1],m[2]]).map((m,i)=>[m[0],m[1],m[2],[132,132,1286,1286][i],[236,406,236,566][i]]);
  const calls=beats.map(b=>{const o=ease((t-b[0])/0.7);
    return o<=0?'':`<div class="call" style="left:${b[3]}px;top:${b[4]}px;max-width:460px;opacity:${o.toFixed(2)};transform:translateY(${((1-o)*18).toFixed(0)}px)">
      <div class="n">${b[1]}</div><div class="d">${b[2]}</div></div>`}).join('');
  const sc=lerp(2.9,2.5,k);
  return `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#0A2630 0%,#113C45 58%,#0A2630 100%)"></div>
   <svg viewBox="0 0 1920 1080"><g opacity=".13">${TREE_GREEN}</g>
     <polygon points="${poly(L.grass)}" fill="#14434B" opacity=".45"/>
     <g transform="translate(940,706) scale(${sc.toFixed(2)})">${goatAt(k,'#E6D5AF')}</g></svg>
   <div class="vig"></div>
   <div class="ttl sm" style="position:absolute;left:0;right:0;top:58px;text-align:center;font-size:66px">${EP.mutTitle}</div>
   ${calls}
   <div class="chip sm" style="left:62px;bottom:72px"><div class="lab">Year</div><div class="val">${fmt(year)}</div></div>
   <div class="chip sm" style="left:420px;bottom:72px"><div class="lab">Goats</div><div class="val">${fmt(Math.round(lerp(EP.popCrash,EP.popFinal,p)))}</div></div>
   <div class="chip sm" style="left:660px;bottom:72px"><div class="lab">Shoulder ht</div><div class="val">${Math.round(lerp(EP.heightCm[0],EP.heightCm[1],k))}<span class="u"> cm</span></div></div>
   ${meter(mpct)}
   ${fl>0?`<div style="position:absolute;inset:0;background:#FFF3C9;opacity:${(fl*.72).toFixed(2)}"></div>`:''}
   ${hit?`<div class="ttl amber" style="position:absolute;left:0;right:0;top:470px;text-align:center;font-size:150px;opacity:${ease((t-15.1)/0.5).toFixed(2)}">100% WEIRD</div>`:''}`;
}});

/* 6 — REVEAL 18s */
SCENES.push({id:'06_reveal',dur:18,html(t){
  const ph1=t<6.4, ph2=t>=6.4&&t<12.0, ph3=t>=12.0;
  if(ph1){
    const o=ease(t/0.8), n=ease((t-1.0)/0.8), m=ease((t-2.6)/0.9);
    return `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#0A2630,#15505C)"></div>
     <svg viewBox="0 0 1920 1080"><g transform="translate(470,760) scale(2.5)">${goatAt(1,'#E6D5AF')}</g></svg>
     <div class="vig"></div>
     <div class="ttl sm" style="position:absolute;left:0;right:0;top:88px;text-align:center;font-size:76px;opacity:${o.toFixed(2)}">AND THEN THE TWIST &mdash;</div>
     <div style="position:absolute;left:0;right:0;top:214px;text-align:center;opacity:${n.toFixed(2)}">
       <div class="ttl amber" style="font-size:104px">THIS ANIMAL WAS REAL.</div>
       <div class="ttl xs cyanT" style="font-size:62px;margin-top:14px;font-style:italic">${EP.realName}</div></div>
     <div class="fact" style="right:92px;top:430px;width:760px;height:430px;opacity:${m.toFixed(2)}">
       <svg viewBox="0 0 760 430" style="width:760px;height:430px">
         <rect width="760" height="430" rx="20" fill="#DCE6E0"/>
         <ellipse cx="400" cy="214" rx="300" ry="150" fill="#79B7D6"/>
         <polygon points="330,176 436,166 470,206 420,246 336,238" fill="#8FC45A" stroke="#1E3A2E" stroke-width="4"/>
         <polygon points="500,206 548,200 560,224 516,236" fill="#8FC45A" stroke="#1E3A2E" stroke-width="4"/>
         <text x="352" y="150" font-family="Baloo2" font-weight="800" font-size="34" fill="#17323F">${EP.mapLabels[0]}</text>
         <text x="498" y="186" font-family="Baloo2" font-weight="800" font-size="24" fill="#17323F">${EP.mapLabels[1]}</text>
         <text x="236" y="330" font-family="Fredoka" font-weight="600" font-size="30" fill="#4C6470">${EP.mapRegion}</text>
       </svg><div class="src">${EP.mapSource}</div></div>`;
  }
  if(ph2){
    const u=t-6.4;
    const rows=EP.facts.map((f,i)=>[0.2+i*1.7,f]);
    const r=rows.map((x,i)=>{const o=ease((u-x[0])/0.6);
      return `<div class="ttl xs" style="font-size:56px;text-align:left;margin:0 0 30px;opacity:${o.toFixed(2)};transform:translateX(${((1-o)*-28).toFixed(0)}px)">&bull; ${x[1]}</div>`}).join('');
    return `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#0A2630,#123F4A)"></div>
     <svg viewBox="0 0 1920 1080"><g opacity=".22" transform="translate(1520,900) scale(3.1)">${goatAt(1,'#E6D5AF')}</g></svg>
     <div style="position:absolute;left:110px;top:214px;width:1280px">${r}</div>
     <div class="ttl xs" style="position:absolute;left:112px;bottom:112px;font-size:30px;opacity:.9;color:#9FF0DD">${EP.citation}</div>`;
  }
  const u=t-12.0;
  const o=ease(u/0.7), ext=ease((u-2.0)/0.8), cta=ease((u-3.4)/0.9);
  const hum=`<g opacity="${o.toFixed(2)}">${[0,1,2].map(i=>`<g transform="translate(${1330+i*96},${ISL.cy+104}) scale(.9)">
     <rect x="-7" y="-58" width="14" height="40" rx="6" fill="#2B3A44"/><circle cx="0" cy="-66" r="10" fill="#4A3B2A"/>
     <rect x="-9" y="-20" width="7" height="22" rx="3" fill="#2B3A44"/><rect x="2" y="-20" width="7" height="22" rx="3" fill="#2B3A44"/>
     <rect x="8" y="-74" width="4" height="58" rx="2" fill="#6B4F32"/></g>`).join('')}</g>`;
  return cam(1.05,0,16,island(.55,{extra:`<g opacity="${(1-ext).toFixed(2)}">`+herdC(10,99,1)+`</g>`+hum}))
   +`<div class="vig"></div>${chips(5000000,ext>.4?0:Math.round(lerp(3100,0,ext/0.4)),'Predators',ext>.2?'1':'0','')}
   ${meter(100)}
   <div style="position:absolute;left:0;right:0;top:214px;text-align:center;opacity:${ext.toFixed(2)}">
     <div class="ttl coralT" style="font-size:108px">THEN WE SHOWED UP.</div>
     <div class="ttl xs" style="font-size:44px;margin-top:12px">${EP.extinct}</div></div>
   <div style="position:absolute;left:0;right:0;bottom:170px;text-align:center;opacity:${cta.toFixed(2)}">
     <div class="ttl sm amber" style="font-size:62px">${EP.ctaBig}</div>
     <div class="ttl xs" style="font-size:38px;margin-top:10px">${EP.ctaSmall}</div></div>`;
}});

/* driver */
window.SCENES=SCENES;
window.seek=function(i,t){
  const s=SCENES[i];
  document.getElementById('stage').innerHTML=s.html(t);
  return true;
};
window.MANIFEST=SCENES.map(s=>({id:s.id,dur:s.dur}));
