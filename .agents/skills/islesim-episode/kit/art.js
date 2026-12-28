/* ---------- deterministic rng ---------- */
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
const easeOut=t=>1-Math.pow(1-clamp(t,0,1),3);
const fmt=n=>Math.round(n).toLocaleString('en-US');

/* ---------- low-poly blob ---------- */
function blob(cx,cy,rx,ry,n,seed,jit){
  const r=mulberry(seed),pts=[];
  for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2, k=1+(r()-.5)*jit;
    pts.push([cx+Math.cos(a)*rx*k, cy+Math.sin(a)*ry*k]);
  }
  return pts;
}
function scalePts(pts,cx,cy,s,dy){return pts.map(p=>[cx+(p[0]-cx)*s, cy+(p[1]-cy)*s+(dy||0)])}
const poly=p=>p.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ');
function inPoly(x,y,pts){let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const xi=pts[i][0],yi=pts[i][1],xj=pts[j][0],yj=pts[j][1];
  if((yi>y)!=(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c}

/* ---------- island ---------- */
const ISL={cx:960,cy:612,rx:640,ry:268};
function islandLayers(seed){
  const base=blob(ISL.cx,ISL.cy,ISL.rx,ISL.ry,26,seed,.26);
  return {
    base,
    shallow:scalePts(base,ISL.cx,ISL.cy,1.26,16),
    surf:scalePts(base,ISL.cx,ISL.cy,1.09,8),
    sand:base,
    grass:scalePts(base,ISL.cx,ISL.cy,.855,-16),
    grassDk:scalePts(base,ISL.cx,ISL.cy,.60,-40),
    rock:scalePts(base,ISL.cx,ISL.cy,.30,-64)
  };
}
function trees(L,seed,count){
  const r=mulberry(seed),out=[];let guard=0;
  while(out.length<count && guard++<count*40){
    const x=ISL.cx+(r()-.5)*ISL.rx*1.8, y=ISL.cy+(r()-.5)*ISL.ry*1.9;
    if(!inPoly(x,y,L.grass))continue;
    if(inPoly(x,y,L.rock)&&r()<.75)continue;
    out.push({x,y,s:.72+r()*.62,k:r()<.34?1:0,p:r()});
  }
  return out.sort((a,b)=>a.y-b.y);
}
function treeSVG(t,dead){
  const s=t.s, x=t.x, y=t.y;
  const g1=dead?'#A58E6A':'#4E8F36', g2=dead?'#BBA47E':'#67A844', tr='#6B4F32';
  if(t.k===1){ // bush
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(2)})">
      <ellipse cx="0" cy="2" rx="15" ry="5" fill="rgba(0,0,0,.14)"/>
      <circle cx="-6" cy="-8" r="9" fill="${g1}"/><circle cx="6" cy="-7" r="8" fill="${g1}"/>
      <circle cx="0" cy="-14" r="10" fill="${g2}"/></g>`;
  }
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(2)})">
    <ellipse cx="0" cy="2" rx="13" ry="4.5" fill="rgba(0,0,0,.16)"/>
    <rect x="-3" y="-13" width="6" height="14" rx="2.5" fill="${tr}"/>
    <polygon points="0,-40 -14,-12 14,-12" fill="${g1}"/>
    <polygon points="0,-34 -10,-16 10,-16" fill="${g2}"/></g>`;
}

/* ---------- parametric goat (faces right, feet at 0,0) ---------- */
function goat(p){
  const o=Object.assign({legLen:78,bodyLen:150,bodyH:58,neck:46,headW:52,headH:42,
    muzzle:26,eyeFront:0,eyeR:5.5,horn:34,incisor:0,coat:'#D8C49A',dark:'#B9A076',
    horncol:'#6E5B43',ear:1},p);
  const bb=-o.legLen, bt=bb-o.bodyH, bf=o.bodyLen/2, bk=-o.bodyLen/2;
  const lw=Math.max(8,o.bodyH*.21), lr=lw*.5;
  const leg=(x,dk)=>`<rect x="${(x-lw/2).toFixed(1)}" y="${bb.toFixed(1)}" width="${lw.toFixed(1)}" height="${o.legLen.toFixed(1)}" rx="${lr.toFixed(1)}" fill="${dk?o.dark:o.coat}"/>
     <rect x="${(x-lw/2).toFixed(1)}" y="${(bb+o.legLen-7).toFixed(1)}" width="${lw.toFixed(1)}" height="7" rx="3" fill="#4A3B2A"/>`;
  // neck + head geometry
  const sx=bf-10, sy=bt+8;
  const hx=sx+o.neck*.80, hy=sy-o.neck*.86;
  const mz=hx+o.headW*.46+o.muzzle*.5;
  const eyeX=lerp(hx-o.headW*.10, hx+o.headW*.30, o.eyeFront);
  const eyeY=hy-o.headH*.12;
  const inc=o.incisor;
  return `<g>
   <ellipse cx="0" cy="3" rx="${(o.bodyLen*.62).toFixed(0)}" ry="${(o.bodyH*.17).toFixed(0)}" fill="rgba(0,0,0,.17)"/>
   ${leg(bk+lw*1.1,1)}${leg(bf-lw*1.5,1)}
   <path d="M ${bk-6} ${bt+o.bodyH*.42} q -16 -10 -8 -26 q 10 6 14 14 Z" fill="${o.dark}"/>
   <rect x="${bk.toFixed(1)}" y="${bt.toFixed(1)}" width="${o.bodyLen.toFixed(1)}" height="${o.bodyH.toFixed(1)}" rx="${(o.bodyH*.44).toFixed(1)}" fill="${o.coat}"/>
   <rect x="${(bk+6).toFixed(1)}" y="${(bt+o.bodyH*.56).toFixed(1)}" width="${(o.bodyLen-12).toFixed(1)}" height="${(o.bodyH*.40).toFixed(1)}" rx="${(o.bodyH*.20).toFixed(1)}" fill="${o.dark}" opacity=".5"/>
   ${leg(bk+lw*2.0,0)}${leg(bf-lw*.6,0)}
   <path d="M ${sx-14} ${sy+16} L ${(hx-o.headW*.34).toFixed(1)} ${(hy+o.headH*.34).toFixed(1)} L ${(hx-o.headW*.02).toFixed(1)} ${(hy-o.headH*.22).toFixed(1)} L ${(sx+16)} ${(sy-4)} Z" fill="${o.coat}"/>
   <ellipse cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" rx="${(o.headW*.5).toFixed(1)}" ry="${(o.headH*.5).toFixed(1)}" fill="${o.coat}"/>
   <rect x="${(hx+o.headW*.18).toFixed(1)}" y="${(hy-o.headH*.17).toFixed(1)}" width="${(o.muzzle+o.headW*.22).toFixed(1)}" height="${(o.headH*.50).toFixed(1)}" rx="${(o.headH*.24).toFixed(1)}" fill="${o.coat}"/>
   <ellipse cx="${(mz+o.muzzle*.30).toFixed(1)}" cy="${(hy+o.headH*.04).toFixed(1)}" rx="${(o.muzzle*.26).toFixed(1)}" ry="${(o.headH*.17).toFixed(1)}" fill="${o.dark}"/>
   ${inc>0?`<rect x="${(hx+o.headW*.34+o.muzzle*.86).toFixed(1)}" y="${(hy+o.headH*.17).toFixed(1)}" width="${(4.5+inc*2.6).toFixed(1)}" height="${(4+inc*11).toFixed(1)}" rx="2" fill="#FFFBEF" stroke="#7E6C52" stroke-width="1.6"/>`:''}
   ${o.ear?`<ellipse cx="${(hx-o.headW*.30).toFixed(1)}" cy="${(hy-o.headH*.30).toFixed(1)}" rx="${(o.headW*.20).toFixed(1)}" ry="${(o.headH*.15).toFixed(1)}" transform="rotate(-28 ${(hx-o.headW*.30).toFixed(1)} ${(hy-o.headH*.30).toFixed(1)})" fill="${o.dark}"/>`:''}
   ${o.horn>2?`<path d="M ${(hx-o.headW*.16).toFixed(1)} ${(hy-o.headH*.44).toFixed(1)} q ${(-o.horn*.5).toFixed(1)} ${(-o.horn*.78).toFixed(1)} ${(-o.horn*.12).toFixed(1)} ${(-o.horn*1.06).toFixed(1)} q ${(o.horn*.40).toFixed(1)} ${(o.horn*.20).toFixed(1)} ${(o.horn*.30).toFixed(1)} ${(o.horn*.92).toFixed(1)} Z" fill="${o.horncol}"/>`:''}
   <circle cx="${eyeX.toFixed(1)}" cy="${eyeY.toFixed(1)}" r="${o.eyeR.toFixed(1)}" fill="#20160E"/>
   ${o.eyeFront>.45?`<circle cx="${(eyeX+o.eyeR*2.3).toFixed(1)}" cy="${(eyeY+1.5).toFixed(1)}" r="${(o.eyeR*.86).toFixed(1)}" fill="#20160E" opacity="${((o.eyeFront-.45)/.55).toFixed(2)}"/>`:''}
   <circle cx="${(eyeX+o.eyeR*.33).toFixed(1)}" cy="${(eyeY-o.eyeR*.36).toFixed(1)}" r="${(o.eyeR*.33).toFixed(1)}" fill="#fff" opacity=".9"/>
  </g>`;
}
/* evolution presets 0 = mainland goat, 1 = Myotragus */
function goatAt(k,coat){
  k=clamp(k,0,1);
  return goat({
    legLen:lerp(86,30,k), bodyLen:lerp(158,116,k), bodyH:lerp(60,50,k),
    neck:lerp(50,20,k), headW:lerp(52,46,k), headH:lerp(42,38,k),
    muzzle:lerp(28,20,k), eyeFront:k, eyeR:lerp(5.6,4.2,k),
    horn:lerp(36,17,k), incisor:k>.25?(k-.25)/.75:0,
    coat:coat||'#D8C49A', dark:'#B59C73'
  });
}
