/* ===== CUERPO 3D: huesos esculpidos y músculos con fibras ===== */
function construirModelo(){
  const {seg,curva:cv,elip,tri,lamina,mallar,espejo}=Escultor;
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>{const l=Math.hypot(...a)||1;return mul(a,1/l)};


  // malla de músculo: ext = [coordenada de la fibra, posición a lo largo]
  function malla(filas,ext){
    const pos=[],idx=[],n=filas[0].length;filas.forEach(f=>f.forEach(p=>pos.push(p)));
    for(let i=0;i<filas.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c)}
    const nor=pos.map(()=>[0,0,0]);
    for(let i=0;i<idx.length;i+=3){const [a,b,c]=[idx[i],idx[i+1],idx[i+2]],m=cross(sub(pos[b],pos[a]),sub(pos[c],pos[a]));
      [a,b,c].forEach(v=>nor[v]=add(nor[v],m))}
    let vol=0;for(let i=0;i<idx.length;i+=3){const [a,b,c]=[pos[idx[i]],pos[idx[i+1]],pos[idx[i+2]]],x=cross(b,c);vol+=a[0]*x[0]+a[1]*x[1]+a[2]*x[2]}
    return {pos,idx,nor:nor.map(v=>norm(mul(v,vol<0?-1:1))),ext:[].concat(...ext)};
  }
  function curvaP(pts,t){
    const s=pts.length-1,i=Math.min(Math.floor(t*s),s-1),u=t*s-i,p0=pts[Math.max(i-1,0)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(i+2,s)];
    return [0,1,2].map(k=>.5*(2*p1[k]+(p2[k]-p0[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u*u+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*u*u*u));
  }
  function huso(pts,r,plano=.7){ // vientre muscular con tendones en los extremos
    const filas=[],ext=[],S=34,L=26;let u=null;
    for(let i=0;i<=S;i++){const t=i/S,c=curvaP(pts,t),d=norm(sub(curvaP(pts,Math.min(1,t+.01)),curvaP(pts,Math.max(0,t-.01))));
      if(!u)u=norm(cross(d,Math.abs(d[2])<.9?[0,0,1]:[1,0,0]));
      u=norm(sub(u,mul(d,u[0]*d[0]+u[1]*d[1]+u[2]*d[2])));const v=cross(d,u),rr=.22+(r-.22)*Math.pow(Math.sin(Math.PI*cl(t*.92+.04)),.8);
      const f=[],e=[];for(let j=0;j<L;j++){const a=j/L*Math.PI*2,k=rr*(1+.045*Math.sin(a*7+t*3));
        f.push(add(c,add(mul(u,Math.cos(a)*k),mul(v,Math.sin(a)*k*plano))));e.push([j/L*Math.max(3,Math.round(r*7)),t])}
      filas.push(f);ext.push(e)}
    return malla(filas,ext);
  }
  const cl=v=>Math.max(0,Math.min(1,v));
  function abanico(a,b,g=.9){ // músculo plano: las fibras van del borde a al borde b
    const filas=[],ext=[],S=30,M=16;
    for(let i=0;i<=S;i++){const t=i/S,p=curvaP(a,t),q=curvaP(b,t),f=[],at=[],e=[],ea=[];
      for(let j=0;j<=M;j++){const s=j/M,x=add(p,mul(sub(q,p),s));
        const nn=norm(cross(sub(curvaP(a,Math.min(1,t+.05)),curvaP(a,Math.max(0,t-.05))),sub(q,p)));
        const gr=g*(.18+.82*Math.sin(Math.PI*(.06+.88*s)))*(.5+.5*Math.sin(Math.PI*(.04+.92*t)))/2;
        f.push(add(x,mul(nn,gr)));at.push(add(x,mul(nn,-gr)));e.push([t*14,s]);ea.push([t*14,s])}
      filas.push(f.concat(at.reverse()));ext.push(e.concat(ea.reverse()))}
    return malla(filas,ext);
  }
  const unir=(...ms)=>{const r={pos:[],idx:[],nor:[],ext:[]};ms.forEach(m=>{const o=r.pos.length;r.pos.push(...m.pos);r.nor.push(...m.nor);r.ext.push(...m.ext);m.idx.forEach(i=>r.idx.push(i+o))});return r};

  const partes=[];
  const HUESO=[.83,.76,.62],CART=[.66,.73,.76],LIG=[.80,.80,.74],MUS=[.66,.19,.16];
  function parte(clave,tipo,region,geo,es,en,color,capa=0,marcas=[]){partes.push({id:partes.length+1,clave,tipo,region,geo,es,en,color,capa,marcas})}
  function hueso(clave,region,geo,es,en,marcas){const d=HUESOS[clave];parte(clave,"hueso",region,geo,es||d.es,en||d.en,HUESO,0,marcas)}
  const refl=ms=>ms.map(([n,p])=>[n,[-p[0],p[1],p[2]]]);
  function par(clave,region,geo,marcas,es,en,gen="o"){
    const d=HUESOS[clave];es=es||d.es;en=en||d.en;
    hueso(clave,region,geo,`${es}, izquierd${gen}`,`${en}, left`,marcas);
    hueso(clave,region,espejo(geo),`${es}, derech${gen}`,`${en}, right`,refl(marcas));
  }
  function musculo(clave,geo,capa){
    const d=MUSCULOS[clave];
    [[geo,"izq.","left"],[espejo(geo),"der.","right"]].forEach(([g,l,e])=>parte(clave,"musculo",d.region,g,`${d.es} (${l})`,`${d.en} (${e})`,capa===1?[.54,.14,.13]:MUS,capa));
  }
  const largo=(p,d,x)=>[["Epífisis proximal",p],["Diáfisis",d],["Epífisis distal",x]];

  /* --- CRÁNEO: se esculpe completo y se separa hueso por hueso --- */
  const DIENTE=[.93,.90,.80];
  const dientes=(y,z,r,alto)=>[...Array(16)].map((_,i)=>{const a=(i-7.5)/7.5,x=a*3.25,zz=z-a*a*3.6;return seg([x,y,zz],[x*1.01,y+alto,zz+.04],r*(Math.abs(a)>.5?1.08:.9),r*.5)});
  const lados=f=>[f(1),f(-1)];
  const MARCAS_CRANEO=[["Hueso frontal",[0,167.5,7]],["Hueso parietal",[5.5,170,-1.5]],["Hueso temporal",[6.8,162,-1.5]],["Hueso occipital",[0,161,-9.2]],["Órbita",[-2.6,161,6.2]],["Arco cigomático",[6.8,158.7,2]],["Apófisis mastoides",[5.4,156,-2.8]],["Maxilar",[2,156,7.4]],["Abertura nasal",[0,158,6.8]]];
  const craneoBase=[
    elip([0,164.8,-1.4],[6.9,6.5,8.3]),elip([0,166.2,1.8],[6,5.1,5.5]),elip([0,161,-3.8],[5.7,4.8,4.9]),
    elip([0,159.4,3.5],[4.2,3.3,3.5]),elip([0,156.2,5.3],[3.1,1.7,2.3]),elip([0,155,6],[3.2,1,2.2]),
    ...lados(s=>cv([[s*.55,162.5,7.35],[s*1.9,163.35,7.45],[s*3.6,163.5,6.9],[s*4.9,162.3,5.7],[s*5.25,160.6,5.2]],[.42,.48,.4,.45,.5],6)),
    ...lados(s=>cv([[s*5.25,160.6,5.2],[s*4.7,159,6],[s*3,158.7,6.8],[s*1.7,158.9,7.2]],[.55,.62,.45,.4],5)),
    ...lados(s=>elip([s*4.4,158.5,4.7],[1.4,1.35,1.4])),
    elip([0,160.4,4.3],[5.05,3.6,3.05]),elip([0,157.6,5],[3.7,2.6,2.7]),elip([0,163.8,3.4],[5.4,2.6,4.1]),
    ...lados(s=>cv([[s*3.3,155.2,5.4],[s*4,157,5],[s*4.7,158.6,4.4]],[.7,.8,.9])),
    ...lados(s=>cv([[s*5,158.6,5],[s*6.35,158.5,3.4],[s*6.85,158.8,1.2],[s*6.5,159.2,-.7],[s*5.5,159.6,-1.8]],[.8,.46,.4,.46,.7],6)),
    ...lados(s=>seg([s*5.3,159.2,-3.2],[s*5,155.5,-2.6],1.15,.45)),
    ...lados(s=>seg([s*3.6,156.9,5.2],[s*3,154.9,6],.75,.55)),
    seg([0,162.4,7.3],[0,160.4,8],.62,.4),
    cv([[-3.2,154.7,5],[-2,154.6,7.2],[0,154.6,8],[2,154.6,7.2],[3.2,154.7,5]],[.55,.5,.5,.5,.55],6),
    ...lados(s=>elip([s*1.7,156.4,-3.8],[.75,.5,1.2]))
  ];
  const huecos=[
    elip([0,165,-1.3],[6.05,5.55,7.35]),elip([0,166,2],[5.2,4.2,4.5]),elip([0,161.8,-3.8],[4.8,3.9,4.1]),
    ...lados(s=>elip([s*2.6,160.65,8],[1.85,1.65,2.8])),...lados(s=>elip([s*2.15,160.75,5],[1.3,1.25,2.4])),...lados(s=>seg([s*2,160.9,4.4],[s*1,161.2,1.5],.55,.25)),
    elip([0,157.55,7.6],[.72,1.2,3.4]),elip([0,156.95,7.8],[1.12,.75,3.2]),elip([0,157.5,3.6],[1.25,1.75,3]),
    ...lados(s=>elip([s*7.1,161.3,1.6],[1.35,2.5,2.8])),
    ...lados(s=>elip([s*5.75,157.9,.9],[1.15,.85,1.9])),
    ...lados(s=>seg([s*7,158,-1.4],[s*4.6,158.2,-1.5],.48,.4)),
    ...lados(s=>elip([s*2.45,158,7.6],[.24,.24,.9])),
    ...lados(s=>elip([s*2.9,163.55,7.55],[.18,.18,.6])),
    ...lados(s=>elip([s*3.9,156.2,3.6],[.9,1,2])),
    elip([0,154.2,1.6],[2.5,1.7,3.2]),elip([0,156.4,-3],[1.35,2.6,1.55]),
    ...lados(s=>elip([s*3,156.6,0],[1.3,1.2,1.4]))
  ];
  // regiones: valor negativo = dentro. Las suturas llevan un zigzag.
  const zig=(x,y,z)=>.2*Math.sin(x*4.3+z*3.1)*Math.sin(y*3.7+z*2.3)+.07*Math.sin(x*11+y*9+z*10);
  const M=Math.max,m_=Math.min;
  const REG=[
    ["zigI",(x,y,z)=>M((3.5+(160-y)*.32-x)*.95,3.1-z,y-162.1,155.4-y)],["zigD",(x,y,z)=>M((3.5+(160-y)*.32+x)*.95,3.1-z,y-162.1,155.4-y)],
    ["esfI",(x,y,z)=>M(3.6-x,x-5.95,1.5-z,z-3.4,y-163.2,157.6-y)],["esfD",(x,y,z)=>M(3.6+x,-x-5.95,1.5-z,z-3.4,y-163.2,157.6-y)],
    ...[["temI",1],["temD",-1]].map(([n,s])=>[n,(x,y,z)=>M(3.5-s*x,m_((Math.hypot((z+1.4)/4.5,(y-159)/4.8)-1)*4,M(5-s*x,z-3.2,-2-z,y-160.3,157.2-y)))]),
    ["occ",(x,y,z)=>m_((z+5.1+(y-164)*.55)*.85,M(y-160,z-.6))],
    ["fro",(x,y,z)=>M(2.2-z,161.75-y)],
    ["parI",(x,y,z)=>M(-x,160-y,z-2.25,m_(163.5-y,3.6-x))],["parD",(x,y,z)=>M(x,160-y,z-2.25,m_(163.5-y,3.6+x))],
    ["maxI",(x,y,z)=>-x],["maxD",(x,y,z)=>x]
  ];
  const region=n=>{const k=REG.findIndex(q=>q[0]===n),f=REG[k][1],antes=REG.slice(0,k).map(q=>q[1]);
    return (x,y,z)=>{const w=zig(x,y,z),a=x+w*.35,b=y+w,c=z+w;let d=f(a,b,c);for(const g of antes){const v=-g(a,b,c);if(v>d)d=v}return d+.035}};
  const nasal=s=>lamina([[s*.06,162.5,7.95],[s*.72,162.35,7.75],[s*1.08,159.7,8.1],[s*.07,159.35,8.75]],.2);
  const huecoNasal=lados(s=>nasal(s)).flat();
  let primero=true;
  function pieza(reg,es,en,ficha,{suma,resta,corta,h=.2,k=1.25,color=HUESO,clave="craneo"}={}){
    const geo=mallar(suma||craneoBase,{resta:resta||[...huecos,...huecoNasal],corta:corta!==undefined?corta:region(reg),h,k:suma?.3:k,fino:true});
    // oscurece el fondo de las órbitas para dar profundidad
    geo.pos.forEach((q,i)=>{const d=Math.hypot((Math.abs(q[0])-2.35)/1.9,(q[1]-160.7)/1.7);
      if(d<1.08&&q[2]>1.5&&q[2]<7.4){const hondo=Math.min(1,(7.4-q[2])/2.2);geo.ext[i]=[geo.ext[i][0]*(1-.72*hondo),0]}});
    parte(clave,"hueso","cabeza",geo,es,en,color,0,primero?MARCAS_CRANEO:[]);primero=false;
    Object.assign(partes.at(-1),{ficha,gf:es,gc:"craneo",nc:"Cráneo",ne:"Skull"});
  }
  pieza("fro","Hueso frontal","Frontal bone","neuro");
  pieza("parI","Hueso parietal izquierdo","Left parietal bone","neuro");pieza("parD","Hueso parietal derecho","Right parietal bone","neuro");
  pieza("temI","Hueso temporal izquierdo","Left temporal bone","neuro");pieza("temD","Hueso temporal derecho","Right temporal bone","neuro");
  pieza("occ","Hueso occipital","Occipital bone","neuro");
  // Esfenoides: forma de mariposa (cuerpo, alas y apófisis pterigoides)
  const alas=["esfI","esfD"].map(n=>mallar(craneoBase,{resta:huecos,corta:region(n),h:.2,k:1.25,fino:true}));
  pieza(null,"Esfenoides","Sphenoid bone","neuro",{h:.17,corta:null,suma:[elip([0,158.7,.6],[1.35,1,1.35]),
    ...lados(s=>lamina([[s*.8,158.2,.8],[s*3.4,157.9,.6],[s*5.45,159.6,1.9],[s*5.6,162.6,2.4],[s*4.3,162.2,2.5],[s*2.9,160,1.7],[s*.9,159.3,1.5]],.24)).flat(),
    ...lados(s=>cv([[s*.7,159.6,1.5],[s*2.2,160.2,2],[s*4,160.7,2.1]],[.42,.3,.14])),
    ...lados(s=>lamina([[s*.8,158,.8],[s*1.35,158,.7],[s*2.1,154.4,1.2],[s*1.4,155.6,1.9]],.2)).flat(),
    ...lados(s=>lamina([[s*.75,158,.8],[s*1,158,.9],[s*.95,154.2,1.6],[s*.8,155.5,2.1]],.18)).flat()],
    resta:[elip([0,159.75,.7],[.6,.38,.55]),...lados(s=>seg([s*1.9,159,-1],[s*2.2,159,3],.34))]});
  {const p=partes.at(-1),g={pos:[],nor:[],ext:[],idx:[]};
   [p.geo,...alas].forEach(m=>{const o=g.pos.length;for(const k of ["pos","nor","ext"])for(const v of m[k])g[k].push(v);for(const i of m.idx)g.idx.push(i+o)});p.geo=g}
  // Etmoides: lámina cribosa, apófisis crista galli, lámina perpendicular y laberintos
  pieza(null,"Etmoides","Ethmoid bone","neuro",{h:.14,corta:null,suma:[...lamina([[-1,161.9,2.1],[1,161.9,2.1],[1,162,5.9],[-1,162,5.9]],.16),
    ...lamina([[0,162.1,3.2],[0,163.3,4.7],[0,162.1,5.6]],.17),...lamina([[0,162,2.4],[0,162,6.3],[0,158.4,6.9],[0,159.6,4]],.14),
    ...lados(s=>[elip([s*.93,160.9,4.1],[.42,.95,1.75]),cv([[s*.8,159.9,2.8],[s*.65,159.2,4.3],[s*.75,159.1,5.6]],[.22,.28,.15])]).flat()],
    resta:[...[-1,1].flatMap(s=>[2.8,3.5,4.2,4.9].map(z=>seg([s*.45,161.5,z],[s*.45,162.4,z],.12))),...lados(s=>elip([s*1.4,160.6,3.6],[.2,.25,.4])),...lados(s=>elip([s*1.4,161,4.9],[.2,.25,.35]))]});
  /* huesos de la cara */
  [["I",1,"izquierdo","Left",lados],["D",-1,"derecho","Right",lados]].forEach(([L,s,es,en])=>{
    pieza("max"+L,`Maxilar ${es}`,`${en} maxilla`,"cara");
    pieza("zig"+L,`Hueso cigomático ${es}`,`${en} zygomatic bone`,"cara");
    pieza(null,`Hueso nasal ${es}`,`${en} nasal bone`,"cara",{h:.11,corta:null,suma:nasal(s),resta:[]});
    pieza(null,`Hueso lagrimal ${es}`,`${en} lacrimal bone`,"cara",{h:.1,corta:null,suma:lamina([[s*1.02,162,6.1],[s*1.12,162,7.15],[s*1.2,159.9,7],[s*1.05,159.9,6.05]],.15),resta:[seg([s*1.3,162.2,6.85],[s*1.35,159.7,6.75],.17)]});
    pieza(null,`Hueso palatino ${es}`,`${en} palatine bone`,"cara",{h:.12,corta:null,suma:[...lamina([[s*.08,154.75,2.2],[s*1.9,154.75,2.2],[s*1.9,154.75,3.9],[s*.08,154.75,4]],.2),...lamina([[s*1.5,154.8,2.3],[s*1.5,154.8,3.7],[s*1.35,157.8,3.2],[s*1.35,157.8,2.5]],.17),elip([s*1.55,158.1,3.2],[.35,.35,.4])],resta:[elip([s*1.35,154.8,3],[.22,.5,.22])]});
    pieza(null,`Cornete nasal inferior ${es}`,`${en} inferior nasal concha`,"cara",{h:.1,corta:null,suma:[cv([[s*1.15,157.5,3.2],[s*.82,157.25,4.4],[s*.8,157.15,5.5],[s*1.05,157,6.5]],[.14,.27,.26,.1]),cv([[s*1.25,157.2,3.4],[s*1.1,156.75,4.6],[s*1.1,156.7,5.7],[s*1.15,156.9,6.3]],[.1,.2,.18,.08]),...lamina([[s*1.2,157.65,3.7],[s*1.25,157.55,6],[s*.85,157.2,5],[s*.9,157.25,4.2]],.12)],resta:[]});
  });
  pieza(null,"Vómer","Vomer","cara",{h:.11,corta:null,suma:lamina([[0,158.3,1.5],[0,158.5,3.3],[0,157.4,6.2],[0,155.4,6.6],[0,155.1,3.6],[0,156.6,2.1]],.14),resta:[]});
  [["izquierdo",8,16],["derecho",0,8]].forEach(([l,a,b])=>{
    parte("craneo","detalle","cabeza",mallar(dientes(154.4,8.05,.34,-.95).slice(a,b),{h:.1,k:.03,fino:true}),`Dientes superiores, lado ${l}`,"Upper teeth",DIENTE);
    Object.assign(partes.at(-1),{sigue:[`Maxilar ${l}`],gc:"craneo",nc:"Cráneo",ne:"Skull"});
  });

  hueso("mandibula","cabeza",mallar([
    ...lados(s=>cv([[s*5,158.2,.6],[s*4.9,155.5,.2],[s*4.6,152.6,.9],[s*3.4,151.5,4],[0,151,7]],[.65,.7,.85,.75,.85])),
    ...lados(s=>lamina([[s*5,157.4,.3],[s*4.7,152.8,.6],[s*4,152.3,3.4],[s*4.5,155.2,2.8],[s*4.8,157.6,2.4]],.32)).flat(),
    cv([[-3.9,152.6,3.6],[-2.2,152.4,6.3],[0,152.2,7.2],[2.2,152.4,6.3],[3.9,152.6,3.6]],[.55,.75,.85,.75,.55]),
    elip([0,150.9,7.3],[1.7,.9,.8]),cv([[-3.3,153,4.4],[-2,153,6.6],[0,153,7.4],[2,153,6.6],[3.3,153,4.4]],[.42,.4,.42,.4,.42],6)
  ],{h:.17,k:.55,fino:true,resta:[...lados(s=>elip([s*3,152.2,7.1],[.24,.24,.8])),...lados(s=>elip([s*5,154,1.8],[.8,.28,.28]))]}),null,null,
  [["Cóndilo mandibular",[5,158.3,.6]],["Apófisis coronoides",[4.8,157.7,2.5]],["Ángulo mandibular",[4.7,152.4,.7]],["Cuerpo",[3.2,151.4,4.5]],["Agujero mentoniano",[3,152.2,6.6]],["Protuberancia mentoniana",[0,150.7,7.9]]]);

  Object.assign(partes.at(-1),{ficha:"cara",gf:"Mandíbula"});
  parte("mandibula","detalle","cabeza",mallar(dientes(153,7.7,.31,.85),{h:.1,k:.03,fino:true}),"Dientes inferiores","Lower teeth",DIENTE);
  Object.assign(partes.at(-1),{sigue:["Mandíbula"]});

  /* --- COLUMNA --- */
  const eje=[[0,156,-1.8],[0,150,-1],[0,143,-3],[0,134,-6.8],[0,124,-7.6],[0,115,-5],[0,106,-2.2],[0,99,-3.6]];
  const zEn=y=>{for(let i=0;i<eje.length-1;i++){const a=eje[i],b=eje[i+1];if(y<=a[1]&&y>=b[1])return a[2]+(b[2]-a[2])*(a[1]-y)/(a[1]-b[1])}return -3};
  let y=156;const vy={};
  [["cervical","C",7,1.45,1.35],["toracica","T",12,2.45,1.75],["lumbar","L",5,3.2,2.35]].forEach(([k,l,n,alto,r])=>{
    for(let i=1;i<=n;i++){
      const yy=y-alto/2,z=zEn(yy),w=r+(k==="toracica"?i*.04:0),g=k==="cervical"?.75:k==="lumbar"?1.2:1;
      const caida=k==="toracica"?1.9:k==="cervical"?.7:.4, punta=[0,yy-caida,z-w-2.5];
      const suma=[elip([0,yy+alto*.28,z],[w,alto*.18,w*.82]),elip([0,yy-alto*.28,z],[w,alto*.18,w*.82]),elip([0,yy,z],[w*.8,alto*.4,w*.66]),
        ...lados(s=>cv([[s*w*.55,yy,z-w*.55],[s*w*.75,yy,z-w*1.05],[0,yy-.2,z-w*1.45]],[.42*g,.36*g,.42*g])),
        seg([0,yy-.2,z-w*1.45],punta,.45*g,.34*g),
        ...lados(s=>seg([s*w*.75,yy,z-w],[s*(w+1.3),yy+.15,z-w*1.15],.42*g,.34*g)),
        ...lados(s=>seg([s*w*.62,yy-alto*.4,z-w*1.15],[s*w*.62,yy+alto*.4,z-w*1.1],.3*g))];
      const marcas=[["Cuerpo vertebral",[0,yy,z+w*.82]],["Apófisis espinosa",punta],["Apófisis transversa",[w+1.5,yy+.15,z-w*1.15]],["Pedículo",[-w*.7,yy,z-w*.8]],["Lámina",[-w*.45,yy-.1,z-w*1.5]],["Apófisis articular",[w*.62,yy+alto*.55,z-w*1.1]]];
      hueso(k,"tronco",mallar(suma,{h:k==="cervical"?.17:.22,k:.3,resta:[elip([0,yy,z-w*1.0],[w*.36,alto*2,w*.34])]}),
        `Vértebra ${k==="toracica"?"torácica":k}, ${l}${i}`,`${HUESOS[k].en.replace(" vertebra","")} vertebra, ${l}${i}`,marcas);
      vy[l+i]=[yy,z];
      parte(k,"cartilago","tronco",mallar([elip([0,y-alto,zEn(y-alto)],[w*.93,.27,w*.76])],{h:.18}),`Disco intervertebral bajo ${l}${i}`,`Intervertebral disc below ${l}${i}`,CART);
      y-=alto;
    }
  });
  hueso("sacro","tronco",mallar([cv([[0,y-.3,-3.4],[0,y-4,-5.7],[0,y-8,-6.5],[0,y-11,-5.3]],[2.1,1.6,1.1,.6]),
    ...lados(s=>lamina([[s*.5,y-.2,-3.6],[s*4.6,y-1,-4.4],[s*3.4,y-4.5,-6],[s*1.2,y-10,-5.8],[s*.4,y-6,-5.8]],.7)).flat(),
    cv([[0,y-1,-5.8],[0,y-5,-8],[0,y-9,-7.6]],[.5,.45,.3])],
    {h:.25,k:.9,resta:[1,2,3,4].flatMap(i=>lados(s=>seg([s*(2.1-i*.25),y-i*2.05,-10],[s*(2.1-i*.25),y-i*2.05,0],.42)))}),null,null,
    [["Promontorio",[0,y,-1.8]],["Ala del sacro",[4.4,y-1,-4.4]],["Agujeros sacros",[-1.8,y-4,-4.8]],["Cresta sacra media",[0,y-5,-8.5]],["Vértice",[0,y-11,-5.2]]]);
  hueso("coccix","tronco",mallar([cv([[0,y-11.4,-5.2],[0,y-12.8,-4.3],[0,y-14.2,-2.7]],[.8,.55,.25]),...lados(s=>seg([0,y-11.6,-5.2],[s*1,y-11.8,-5],.35,.2))],{h:.18,k:.3}),null,null,[["Base",[0,y-11.2,-5.4]],["Astas del cóccix",[1,y-11.8,-5]],["Vértice",[0,y-14.2,-2.7]]]);

  /* --- TÓRAX --- */
  hueso("esternon","tronco",mallar([...lamina([[-2.7,142.8,5.5],[2.7,142.8,5.5],[1.5,138,7.2],[-1.5,138,7.2]],.5),
    ...lamina([[-1.3,137.5,7.5],[1.3,137.5,7.5],[1.9,128,9.7],[1.4,124.6,10],[-1.4,124.6,10],[-1.9,128,9.7]],.45),
    seg([0,124.3,10],[0,121.4,9.7],.55,.2)],{h:.22,k:.25,resta:[elip([0,143.6,5.5],[1,.8,2])]}),null,null,
    [["Escotadura yugular",[0,142.8,6]],["Manubrio",[1.5,140.5,6.9]],["Ángulo esternal",[0,137.8,7.9]],["Cuerpo",[0,131,9.8]],["Apófisis xifoides",[0,122,10.2]]]);
  const ancho=[6,8.8,10.6,11.9,12.8,13.4,13.8,13.8,13.4,12.6,11,9.5];
  for(let i=1;i<=12;i++){
    const [yy,z]=vy["T"+i],w=ancho[i-1],c=3+Math.min(i,8)*.8;
    let pts=[[1.5,yy,z-1],[3.6,yy,z-2.9],[w*.68,yy-.5,z-2.4],[w*.95,yy-c*.35,z+1],[w,yy-c*.65,z+6]],fin=null;
    if(i<=10){fin=[w*(i<8?.6:.75),yy-c,i<8?8+i*.2:9.8-(i-7)*1.2];pts.push([w*.86,yy-c*.9,fin[2]+.6],fin)}else pts=pts.slice(0,i===11?5:4);
    const rad=[.55,.42,.5,.55,.5,.46,.42].slice(0,pts.length),ult=pts[pts.length-1];
    // sección aplanada: dos curvas muy juntas, una encima de otra
    const g=mallar([cv(pts,rad.map(r=>r*.82),5),cv(pts.map((p,j)=>j?[p[0],p[1]-.45,p[2]]:p),rad.map(r=>r*.74),5),elip(pts[0],[.65,.55,.55]),elip([3.7,yy+.1,z-3.1],[.55,.45,.45])],{h:.2,k:.45});
    par("costilla","tronco",g,[["Cabeza",pts[0]],["Cuello",[2.6,yy,z-2.2]],["Tubérculo",[3.7,yy+.2,z-3.3]],["Ángulo costal",pts[2]],["Cuerpo",pts[3]],["Extremo anterior",ult]],`${i}.ª costilla`,`Rib ${i}`,"a");
    if(fin){const dest=i<=7?[1.3,142-(i-1)*3,6+Math.min(i,5)*.8]:[[3.5,121.5,9.5],[6,119.5,9.5],[8.5,117.5,9]][i-8];
      const gc=mallar([cv([fin,[(fin[0]+dest[0])/2,(fin[1]+dest[1])/2-1,(fin[2]+dest[2])/2+.7],dest],[.46,.42,.46],5)],{h:.2});
      [gc,espejo(gc)].forEach((m,s)=>parte("costilla","cartilago","tronco",m,`Cartílago costal ${i}, ${s?"derecho":"izquierdo"}`,`Costal cartilage ${i}`,CART));}
  }

  /* --- CINTURA ESCAPULAR Y MIEMBRO SUPERIOR --- */
  par("clavicula","superior",mallar([cv([[1.8,142.6,6],[5,142.5,7.4],[9,143,5],[13,144.2,0],[17,144.5,-1.6]],[1.05,.68,.6,.62,.7],6),elip([1.9,142.6,6],[1.1,1.2,.95]),elip([16.8,144.5,-1.5],[1.3,.6,.95])],{h:.2,k:.5}),
    [["Extremo esternal",[1.8,142.8,6.4]],["Cuerpo",[9,143.4,5.3]],["Tubérculo conoideo",[13.3,143.7,-.4]],["Extremo acromial",[17,144.7,-1.6]]],null,null,"a");
  par("escapula","superior",mallar([
    ...lamina([[6,141.5,-9.6],[14.6,139.6,-5.2],[15.4,136.8,-4],[13,132,-8.6],[9.2,124.5,-11.2],[6.4,134,-12]],.3),
    cv([[9,124.8,-11],[13,132,-8.7],[15.4,137,-3.8]],[.65,.6,.9]),cv([[6,141.5,-9.6],[6.3,134,-12],[9,124.8,-11.2]],[.45,.45,.6]),
    cv([[6.4,137,-12.2],[10.5,140,-11.2],[14.5,142.3,-8],[17.6,143.6,-4]],[.35,.65,.75,.65]),elip([17.9,143.6,-2.6],[1.25,.55,2]),
    ...lamina([[6.8,137,-11.8],[14.8,141.8,-7.6],[13.8,139.5,-6.5]],.35),
    elip([15.7,137.8,-3.3],[1.1,2.3,1.7]),cv([[14.6,140.2,-4.3],[13.9,142.2,-1.6],[14.8,141.9,.6],[16.4,140.7,1.4]],[1,.75,.65,.55])
  ],{h:.24,k:.7,resta:[elip([17.4,137.8,-2.7],[1.15,2,1.5])]}),
    [["Acromion",[18.2,144,-1.8]],["Espina",[11,140.6,-11.7]],["Apófisis coracoides",[16.4,140.8,1.7]],["Cavidad glenoidea",[16.4,137.8,-3]],["Borde medial",[6,133,-12.3]],["Ángulo superior",[6,141.8,-9.6]],["Ángulo inferior",[9.2,124.3,-11.4]],["Fosa infraespinosa",[10,134,-11]]],null,null,"a");
  par("humero","superior",mallar([elip([17.8,139,-2.1],[2.35,2.45,2.3]),elip([20.6,139,-1.9],[1.5,1.9,1.8]),elip([19.7,137.8,-.3],[1,1.2,.9]),
    cv([[19.4,137.6,-1.9],[19.9,133,-2],[20.8,126,-2.2],[21.7,119,-2],[22.6,113,-1.8],[23,109.8,-1.5]],[1.8,1.2,1.02,1,1.15,1.25],5),
    elip([21.9,127,-1.7],[.75,3,.75]),
    seg([22.8,111,-1.6],[19.8,108.6,-1.8],1,.9),seg([23.1,111,-1.6],[26,108.9,-1.6],1,.75),
    seg([20.9,108,-1.2],[23.2,108,-1.2],1.05,.75),elip([24.5,108.2,-.7],[1.05,1.05,1.1])
  ],{h:.25,k:1.1,resta:[elip([22.4,109.8,-3.6],[1,1,1.1]),cv([[19.8,141,-.2],[20.1,136,.3]],[.3,.3])]}),
    [["Cabeza",[16,139.5,-2]],["Tubérculo mayor",[22,139.6,-1.8]],["Tubérculo menor",[19.7,137.8,.7]],["Cuello quirúrgico",[19.5,135,-1]],["Tuberosidad deltoidea",[22.6,127,-1.4]],["Epitróclea",[19,108.6,-1.8]],["Epicóndilo",[26.6,108.9,-1.6]],["Tróclea",[22,107,-.4]],["Cóndilo (capítulo)",[24.8,107.4,0]],...largo([18,141.3,-2],[21,123,-1],[23,107,-1.2])]);
  par("radio","superior",mallar([elip([24.8,106,-.5],[1.05,.55,1.05]),cv([[24.8,105.6,-.5],[25.2,103.2,-.4],[26.1,99,0],[27.3,93,.6],[28.1,87,.9],[28.3,84.6,.9]],[.66,.62,.6,.62,.8,1.05],5),
    elip([25,102.6,-.3],[.75,1,.7]),elip([28.2,83.8,.9],[1.6,.95,1.05]),seg([29,84,.9],[29.8,82.2,.9],.6,.3)],{h:.18,k:.6,resta:[elip([28,82.2,.9],[1.2,.55,1.2])]}),
    [["Cabeza",[24.8,106.4,.4]],["Tuberosidad radial",[24.7,102.5,.3]],["Apófisis estiloides",[30,82.2,.9]],...largo([23.8,105.8,-.5],[27.6,94,1.2],[28.8,84.3,2])]);
  par("cubito","superior",mallar([elip([22.1,108.9,-3],[1.05,1.35,1]),seg([22.1,109,-3.2],[22.4,105.6,-2.2],1.15,1),seg([22.2,106.3,-1.7],[22.5,106.3,-.2],.75,.45),
    cv([[22.4,105.6,-2],[23,101,-1.4],[24,96,-.7],[25,90,0],[25.7,85,.4],[25.8,83.8,.4]],[1,.75,.62,.5,.46,.55],5),elip([25.8,83.5,.4],[.8,.65,.8]),seg([26.1,83.3,-.1],[26.3,81.9,-.2],.35,.18)],
    {h:.18,k:.55,resta:[elip([22.3,107.9,-1.2],[1.5,.95,1])]}),
    [["Olécranon",[22,110.4,-3.4]],["Apófisis coronoides",[22.6,106.2,.2]],["Escotadura troclear",[21.5,107.9,-2]],["Apófisis estiloides",[26.4,81.8,-.2]],...largo([21,108.5,-3.5],[23.6,96,-1.2],[25.2,83.8,.8])]);
  const carp=[[25.8,81.9],[27.4,82.1],[29,81.8],[24.8,81],[25.7,80.2],[27,80.4],[28.5,80.3],[29.8,80.2]];
  par("carpo","superior",mallar(carp.map(([x,yy],i)=>elip([x,yy,.8+(i===3?.6:0)],[.78,.68,.74])),{h:.14,k:.08}),
    [["Escafoides",[29,82,1.5]],["Semilunar",[27.4,82.3,1.5]],["Piramidal",[25.6,82,1.5]],["Pisiforme",[24.6,81,1.8]],["Trapecio",[30,80.1,1.4]],["Trapezoide",[28.6,80,1.5]],["Grande",[27,80.1,1.5]],["Ganchoso",[25.5,80,1.5]]]);
  const mano=[],falange=(a,b,r)=>{mano.push(seg(a,b,r*.62,r*.55),elip(a,[r,r*.78,r*.85]),elip(b,[r*.86,r*.7,r*.75]))};
  [[31.9,75,3.1],[30,72.7,1.4],[28.4,72.2,1.2],[26.8,72.6,1],[25.3,73.3,.8]].forEach((p,i)=>{
    falange([[29.9,79.4,1],[28.9,79.2,.9],[27.8,79.2,.9],[26.7,79.3,.9],[25.6,79.3,.8]][i],p,.58);
    let a=[p[0]+(i?0:.25),p[1]-.9,p[2]+(i?0:.1)];
    (i?[3,2.1,1.3]:[2.6,1.7]).forEach((l,j)=>{const b=[a[0]+(i?(i<2?.18:i>2?-.05:.05):.6),a[1]-l,a[2]+.18];falange(a,b,.46-j*.06);a=[b[0],b[1]-.62,b[2]+.05]});
  });
  par("mano","superior",mallar(mano,{h:.14,k:.12}),[["Metacarpianos",[28,76,1.8]],["Falanges proximales",[28.4,70,1.8]],["Falanges medias",[27,67,1.9]],["Falanges distales",[30,64.8,2]],["Pulgar",[32.8,72,3.6]]],"Metacarpianos y falanges","Metacarpals and phalanges","s");
  partes.slice(-2).forEach((p,i)=>p.es=`Metacarpianos y falanges (${i?"mano derecha":"mano izquierda"})`);

  /* --- PELVIS --- */
  const cresta=[[3.6,103.5,-7.4],[6,108,-7.4],[10.5,109.2,-3.6],[13,107.6,.6],[13.4,103.4,4.2]];
  const abajo=[[4,97,-7],[6.8,95.6,-5.2],[8.6,95.5,-2.4],[10.4,96,.4],[11.6,99,2.6]];
  const coxalSuma=[
    ...cresta.slice(1).flatMap((p,i)=>[tri(cresta[i],p,abajo[i],.32),tri(p,abajo[i+1],abajo[i],.32)]),
    cv(cresta,[.85,.8,.75,.8,.8],6),elip([13.3,99.8,3.2],[.7,1,.75]),
    cv([[4.2,99,-6.8],[6.5,95,-4],[9,93.5,-1.6],[11.5,98,1.8],[13.3,103,4]],[.8,1.1,1.5,.8,.7]),
    elip([9.7,92.6,-.2],[2.5,3,2.7]),
    cv([[9.3,94,1.4],[6,91.6,4.4],[2.4,90.2,6.4],[.75,89.7,6.8]],[1.3,.85,.85,.95]),
    cv([[9,92,-2],[8.2,87.5,-3.8],[6.4,84.4,-3],[4,84.6,0],[2,86.5,4],[.9,88,6.4]],[1.4,1.25,1.35,.75,.65,.8]),
    cv([[8,93.5,-3],[6.7,93,-5.6]],[.65,.3]),
    ...lamina([[.8,90,6.7],[3,89.6,5.8],[1.6,87,5]],.5)
  ], coxalResta=[elip([12.2,92,.4],[2.6,2.45,2.5])];
  const marcasCoxal=[["Cresta ilíaca",[10.8,110,-3.6]],["Espina ilíaca anterosuperior",[13.8,103.6,4.6]],["Ala del ilion",[11,104,-2.5]],["Acetábulo",[11,92,.6]],["Rama del pubis",[4,91,6.2]],["Sínfisis del pubis",[.7,89,7]],["Tuberosidad isquiática",[7,83.5,-3.6]],["Agujero obturador",[5.5,88.5,1.5]],["Espina isquiática",[6.5,93,-6]]];
  const Y=(y,z)=>95.2-y+.25*Math.sin(z*3), Z=(y,z)=>z-.6+.2*Math.sin(y*3);
  [["Ilion","Ilium",(x,y,z)=>Y(y,z)+.04,true],["Isquion","Ischium",(x,y,z)=>Math.max(-Y(y,z),Z(y,z))+.04],["Pubis","Pubis",(x,y,z)=>Math.max(-Y(y,z),-Z(y,z))+.04]].forEach(([es,en,corta,pri])=>{
    const g=mallar(coxalSuma,{h:.28,k:1,resta:coxalResta,corta});
    [[g,1,"izquierdo","Left"],[espejo(g),-1,"derecho","Right"]].forEach(([geo,s,l,le])=>{
      parte("coxal","hueso","inferior",geo,`${es} ${l}`,`${le} ${en.toLowerCase()}`,HUESO,0,pri?(s>0?marcasCoxal:refl(marcasCoxal)):[]);
      Object.assign(partes.at(-1),{ficha:"pelvis",gf:`${es} ${l}`,gc:"coxal"+l,nc:`Hueso coxal, ${l}`,ne:`Hip bone, ${le.toLowerCase()}`});
    });
  });
  parte("coxal","cartilago","inferior",mallar([elip([0,88.6,6.6],[.55,1.8,1])],{h:.18}),"Sínfisis del pubis","Pubic symphysis",CART);

  /* --- MIEMBRO INFERIOR --- */
  par("femur","inferior",mallar([elip([9.9,92,.2],[2.25,2.25,2.25]),cv([[10.4,91.6,0],[12.4,90,-.5],[14,88,-.8]],[1.4,1.2,1.6]),
    elip([15.2,89.4,-1.4],[1.55,2.3,1.8]),elip([13,85.4,-2.4],[.95,1.1,1]),seg([15.2,88.5,-1.7],[13.1,85.8,-2.2],.65),
    cv([[14.4,88,-1],[14.5,83,-.3],[13.8,76,.7],[12.4,68,1.1],[11,60,1],[10.2,54,.5],[9.9,51,.2]],[1.9,1.55,1.35,1.28,1.45,1.9,2.3],5),
    cv([[13.8,83,-1.4],[12.4,70,-.2],[10.6,60,-.4]],[.55,.5,.35]),
    elip([7.9,48.9,-.4],[1.95,2,2.9]),elip([11.9,48.9,-.4],[1.9,1.9,2.8]),elip([6.8,50.3,-.5],[1.1,1.3,1.3]),elip([13,50.3,-.5],[1.1,1.3,1.3]),elip([9.9,50.2,1],[2.5,2,1.5])
  ],{h:.3,k:1.4,resta:[elip([9.9,47.4,-2.9],[.85,2.3,2.4]),cv([[9.9,52,3.5],[9.9,47,3.3]],[.55,.55]),elip([7.8,93,.2],[.45,.45,.45])]}),
    [["Cabeza",[8,93,1]],["Cuello",[12,90.4,.8]],["Trocánter mayor",[16.2,91,-1.4]],["Trocánter menor",[12.4,85.2,-3]],["Línea áspera",[12.4,70,-1]],["Cóndilo medial",[7,47.8,-1.5]],["Cóndilo lateral",[13,47.8,-1.5]],["Epicóndilo",[13.9,50.5,-.4]],...largo([10,94.2,.4],[13.2,72,2.2],[9.9,50,2.8])]);
  par("rotula","inferior",mallar([elip([9.8,49.2,4.1],[2.1,1.8,1.05]),seg([9.8,49,4.1],[9.8,46.8,3.9],1.3,.4)],{h:.18,k:.8}),
    [["Base",[9.8,51,4.2]],["Vértice",[9.8,46.4,4]],["Cara anterior",[9.8,49,5.3]],["Carillas articulares",[8.6,49,3.2]]],null,null,"a");
  par("tibia","inferior",mallar([elip([7.9,44.9,-.2],[2.2,1.25,2.6]),elip([11.6,44.9,-.4],[2,1.2,2.3]),elip([9.7,43.6,.4],[3,1.8,2.2]),elip([9.7,42,2.1],[1.1,1.5,.85]),
    cv([[9.7,43,0],[9.4,39,.1],[9,32,.2],[8.6,24,.1],[8.4,16,0],[8.4,11,0],[8.4,9,0]],[2.3,1.55,1.25,1.1,1.05,1.35,1.8],5),
    cv([[9.5,42,2.1],[9.1,32,1.35],[8.5,18,.85],[8.2,10,.8]],[.55,.5,.35,.3]),elip([8.4,8.6,0],[2.1,.95,1.8]),seg([7,9,.2],[6.7,6.6,.4],1,.65)
  ],{h:.27,k:1.2,resta:[elip([7.7,46.5,-.2],[1.5,.6,1.8]),elip([11.8,46.5,-.4],[1.4,.55,1.6])]}),
    [["Meseta tibial",[8,46,1]],["Eminencia intercondílea",[9.8,46,-.6]],["Tuberosidad anterior",[9.7,42,3.2]],["Cresta anterior",[9,31,1.8]],["Maléolo medial",[5.8,7,.4]],...largo([12.8,45,0],[10.1,23,.4],[10.3,9,1])],null,null,"a");
  par("perone","inferior",mallar([elip([13.4,43,-2],[1.05,1.35,1.1]),seg([13.4,43.6,-2.2],[13.3,45.2,-2.4],.45,.2),
    cv([[13.3,42,-1.9],[13,38,-1.7],[12.6,28,-1.5],[11.9,17,-1.3],[11.4,10,-1.1],[11.5,7,-1]],[.6,.46,.5,.45,.55,.85],6),seg([11.5,8,-1],[11.7,5,-1],1,.5)],{h:.18,k:.6}),
    [["Cabeza",[14.2,43.4,-1.8]],["Cuello",[13.3,40.3,-1.4]],["Maléolo lateral",[12.4,5.6,-.8]],...largo([13.4,45,-2.2],[12.6,25,-1],[11.9,8,-.4])]);
  par("tarso","inferior",mallar([elip([9.5,6,.3],[1.75,1.35,2]),elip([9.4,5.4,2.2],[1.15,1,1.2]),cv([[10,3.2,0],[10,2.7,-2.5],[9.8,2.9,-4.6]],[1.35,1.4,1.75]),
    elip([8.2,4.6,3.9],[1.65,1.25,.8]),elip([11.9,3.3,3.8],[1.15,1.2,1.7]),elip([7.2,3.6,5.7],[.75,1.15,1]),elip([8.8,4,5.7],[.72,1.05,1]),elip([10.3,3.7,5.7],[.74,1,1])],{h:.18,k:.18}),
    [["Astrágalo",[9.5,7.5,.8]],["Calcáneo",[9.8,2.4,-6]],["Navicular",[7,5,4]],["Cuboides",[13,3.6,3.8]],["Cuneiformes",[8.8,5.2,5.8]]]);
  const pie=[],hu=(a,b,r)=>pie.push(seg(a,b,r*.6,r*.52),elip(a,[r,r*.85,r*.8]),elip(b,[r*.88,r*.75,r*.7]));
  [7,8.8,10.2,11.5,12.8].forEach((x,i)=>{const fin=[6.5+i*1.85,1.35,13.4-i*.95];
    hu([x,3.4-i*.22,7],fin,i?.62:1);
    let a=[fin[0]+i*.03,1.2,fin[2]+(i?.9:1.25)];
    (i?[1.4,.7,.5]:[2.3,1.4]).forEach(l=>{const b=[a[0]+i*.07,Math.max(.75,a[1]-.12),a[2]+l];hu(a,b,i?.43:.78);a=[b[0],b[1],b[2]+.55]})});
  pie.push(seg([12.9,2.5,7],[14.2,2,6],.55,.35));
  par("pie","inferior",mallar(pie,{h:.15,k:.12}),[["Metatarsianos",[9.5,3.4,10]],["Falanges proximales",[9,2,14.5]],["Falanges distales",[7,1.6,18]],["Tuberosidad del 5.º metatarsiano",[14.5,2,6]]]);
  partes.slice(-2).forEach((p,i)=>p.es=`Metatarsianos y falanges (${i?"pie derecho":"pie izquierdo"})`);
  /* --- Músculos: capa 1 = profundos, capa 2 = superficiales --- */
    musculo("frontal",abanico([[.4,171.2,3.5],[3,171,4],[6,168.5,2.5]],[[.5,163.8,8.6],[2.8,164.6,8.4],[5.4,163.2,6.4]],.55),2);
  musculo("orbicular",huso([[.9,161,8.2],[2.6,162.9,8.1],[4.7,161,6.8],[2.7,159,8],[.9,161,8.2]],.55,.6),2);
  musculo("cigomatico",huso([[5.6,159,5],[4,156.5,6.6],[2.6,154.6,7.4]],.55,.6),2);
  musculo("orbboca",huso([[0,155.5,8.6],[2.4,154,7.8],[0,152.8,8.4]],.5,.7),2);
  musculo("escaleno",huso([[1.8,151,-2],[4,146,-1],[6,141,1]],.9),1);
  musculo("infraespinoso",abanico([[6.6,137,-12.6],[7.2,131,-12.6],[9.6,126,-11.8]],[[18,141,-4.5],[19.5,139,-4.5],[18,136,-5]],1.3),1);
  musculo("serrato",abanico([[9,138,6],[12.8,131,6],[13.6,124,5],[12.6,118,5]],[[11,134,-7],[10.5,130,-9],[10,127,-10],[9.5,125,-10.5]],.8),1);
  musculo("braquial",huso([[21,125,-1],[21.8,117,.2],[22.4,109,.4],[22.6,104,-.6]],1.8),1);
  musculo("braquiorradial",huso([[24.5,115,-1],[26.4,106,.8],[28,96,1.6],[29,85,1.4]],1.45),2);
  musculo("palma",huso([[28.3,82,1.4],[29.8,78,2.2],[31.5,74,3.2]],1,.6),2);
  musculo("tfl",huso([[13.4,103,4],[15.8,94,3],[16,85,1],[13.5,60,-.5],[12.8,45,-.5]],1.55,.45),2);
  musculo("sartorio",huso([[13.2,103,5],[10.5,90,7],[6,72,4.5],[5.6,54,0],[8,42,2]],1,.55),2);
  musculo("gracil",huso([[1.6,87,4.5],[3.8,72,1],[5.5,56,-1.5],[8,42,1]],.85,.6),2);
  musculo("peroneos",huso([[14,42,-1.5],[13.8,32,-.6],[12.8,18,-1.4],[12,7,-2],[13,3.5,3]],1.05),2);
  musculo("extdedos",huso([[11.8,42,1],[11.8,30,2],[10.6,14,2],[10.2,5,5],[10.5,2.8,11]],.9),2);
  musculo("temporal",abanico([[6.6,162,4.5],[7.3,169,0],[6.8,164,-5]],[[5.6,156,3.6],[6,156,2.6],[5.6,156,1.6]],.7),2);
  musculo("masetero",huso([[5.8,157,3],[5.5,155,2.6],[4.7,152,2.4]],1.4,.6),2);
  musculo("ecm",huso([[5.6,158,-2.5],[4.6,151,1.5],[2,143,6.4]],1.5),2);
  musculo("erector",huso([[2.8,148,-6],[3.6,134,-10],[3.8,118,-9],[3.4,100,-7]],2.4,.65),1);
  musculo("iliopsoas",huso([[3,116,-3],[6.5,103,1],[10.5,94,4],[13,85,0]],2.4),1);
  musculo("trapecio",abanico([[.6,157,-6],[.8,142,-8],[.8,130,-12],[.8,117,-11]],[[6,148,-5],[18,145,-4],[11,140,-12],[3,121,-12]]),2);
  musculo("pectoral",abanico([[2,142,7.6],[1.5,134,10],[2,125,11],[5,122,11]],[[17,139,2.5],[20,133,1],[20,131,0],[19,130,0]],1.2),2);
  musculo("dorsal",abanico([[1,128,-11.5],[1.2,115,-9.5],[2,106,-8],[10,108,-7.5]],[[19,133,-3],[18.5,132,-4],[17.5,130,-5],[16.5,128,-5]]),2);
  musculo("recto",abanico([[1,122,11],[1,110,9],[.8,98,9],[.8,89,7.6]],[[7,121,10],[7,110,8.5],[6,98,8.5],[2.5,89,7.4]],1.2),2);
  musculo("oblicuo",abanico([[11.5,125,8],[13.8,118,3],[13,112,-3]],[[6.5,108,9],[11,101,6],[13.6,107,-1]]),2);
  musculo("deltoides",huso([[15,145,0],[21.6,139,-1],[22.4,132,-1.5],[21.5,124,-2]],3.6,.8),2);
  musculo("biceps",huso([[17,139,1],[20.5,129,1.4],[22.5,117,1.6],[25,104,0]],2.3),2);
  musculo("triceps",huso([[16.5,137,-4],[20,127,-5],[22,117,-4.6],[22,108.5,-4]],2.5),2);
  musculo("flexores",huso([[21,109,0],[23.6,101,1.8],[25.8,91,2],[27,82,2]],2),2);
  musculo("extensores",huso([[26,109.5,-2],[27.2,101,-2],[27.8,91,-1],[28,82,-.6]],1.7),2);
  musculo("gluteomedio",abanico([[5,106,-8],[11,109.5,-5],[15,105,2]],[[15,90,-3],[16.3,90,-1],[15.5,89,1]],1.6),1);
  musculo("gluteomayor",huso([[3,103,-8],[9,96,-10.5],[13,88,-7],[14,78,-2]],5.4,.6),2);
  musculo("cuadriceps",unir(huso([[11.5,99,4],[12.3,84,6],[11,67,5.6],[9.8,50.5,4.2]],2.8),huso([[15.5,87,0],[16,75,2],[13.5,60,2.4],[11,50,3.4]],2.6),huso([[11,80,2],[8,67,3.5],[7.4,56,3],[8.8,50,3.4]],2.2)),2);
  musculo("aductores",huso([[3,89,3],[6.5,80,1],[8.8,68,0],[8,50,-1]],2.8,.8),1);
  musculo("isquios",unir(huso([[6,86,-4],[13,72,-4],[13.5,58,-3.5],[13,44,-2.6]],2.4),huso([[5.5,86,-4],[7.8,72,-5],[7,58,-4],[8,43,-2]],2.3)),2);
  musculo("tibial",huso([[11,43,1.6],[11.3,33,2.8],[10,20,2],[7.5,6,3]],1.5),2);
  musculo("soleo",huso([[11,40,-3],[10.6,30,-3.6],[9.8,18,-3],[9.6,5,-5]],2.4),1);
  musculo("gemelos",unir(huso([[11.5,50,-3],[12.2,38,-5.4],[10.5,24,-3.8],[9.8,5,-5.6]],2.1),huso([[8,50,-3],[7.4,37,-5.6],[9,24,-3.8],[9.8,5,-5.6]],2.3)),2);

  /* Grupos según los apuntes de clase */
  partes.forEach(p=>{
    if(p.ficha)return;
    const lado=/derech|\(der/.test(p.es)?"derecho":"izquierdo",n=+(p.es.match(/\d+/)||[0])[0];
    if(["cervical","toracica","lumbar","sacro","coccix"].includes(p.clave)&&p.tipo!=="ligamento")Object.assign(p,{ficha:"columna",gf:"Columna vertebral"});
    else if(p.clave==="costilla"){const g=n<=7?"Costillas verdaderas":n<=10?"Costillas falsas":"Costillas flotantes";Object.assign(p,{ficha:"costillas",gf:g})}
    else if(p.tipo==="hueso"&&["escapula","humero","radio","femur","tibia"].includes(p.clave))Object.assign(p,{ficha:p.clave,gf:p.es});
  });

  /* Los tres cuerpos completos */
  const MODELOS=[
    {id:"musculos",titulo:"CUERPO MUSCULAR",sub:"Todos los músculos",f:p=>true,capas:2},
    {id:"huesos",titulo:"ESQUELETO",sub:"Información de cada hueso",f:p=>p.tipo!=="musculo",capas:0},
    {id:"componentes",titulo:"COMPONENTES ÓSEOS",sub:"Partes de cada hueso",f:p=>p.tipo!=="musculo",capas:0}
  ];
  return {partes,MODELOS};
}
let _cuerpo=null;
const cuerpo=()=>_cuerpo||(_cuerpo=construirModelo());
