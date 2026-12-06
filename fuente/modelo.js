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
        f.push(add(c,add(mul(u,Math.cos(a)*k),mul(v,Math.sin(a)*k*plano))));e.push([j/L*Math.max(2,Math.round(r*4)),t])}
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
        f.push(add(x,mul(nn,gr)));at.push(add(x,mul(nn,-gr)));e.push([t*7,s]);ea.push([t*7,s])}
      filas.push(f.concat(at.reverse()));ext.push(e.concat(ea.reverse()))}
    return malla(filas,ext);
  }
  const unir=(...ms)=>{const r={pos:[],idx:[],nor:[],ext:[]};ms.forEach(m=>{const o=r.pos.length;r.pos.push(...m.pos);r.nor.push(...m.nor);r.ext.push(...m.ext);m.idx.forEach(i=>r.idx.push(i+o))});return r};

  const partes=[];
  const HUESO=[.83,.76,.62],CART=[.66,.73,.76],LIG=[.80,.80,.74],MUS=[.80,.31,.23],FASCIA=[.93,.87,.77];
  function parte(clave,tipo,region,geo,es,en,color,capa=0,marcas=[]){partes.push({id:partes.length+1,clave,tipo,region,geo,es,en,color,capa,marcas})}
  function hueso(clave,region,geo,es,en,marcas){const d=HUESOS[clave];parte(clave,"hueso",region,geo,es||d.es,en||d.en,HUESO,0,marcas)}
  const refl=ms=>ms.map(([n,p])=>[n,[-p[0],p[1],p[2]]]);
  function par(clave,region,geo,marcas,es,en,gen="o"){
    const d=HUESOS[clave];es=es||d.es;en=en||d.en;
    hueso(clave,region,geo,`${es}, izquierd${gen}`,`${en}, left`,marcas);
    hueso(clave,region,espejo(geo),`${es}, derech${gen}`,`${en}, right`,refl(marcas));
  }
  function musculo(clave,geo,capa){
    const d=MUSCULOS[clave];let gr={inferior:1.25,superior:1.0,tronco:.55,cabeza:.12}[d.region]||.5;if(['tenar','hipotenar','interoseos','abd_hallux','abd_quinto','ext_corto','interoseos_pie'].includes(clave))gr=.18;else if(clave==='gluteomayor')gr=1.9;else if(clave==='gluteomedio')gr=1.6;
    geo={pos:geo.pos.map((q,i)=>[q[0]+geo.nor[i][0]*gr,q[1]+geo.nor[i][1]*gr,q[2]+geo.nor[i][2]*gr]),nor:geo.nor,ext:geo.ext,idx:geo.idx};
    [[geo,"izq.","left"],[espejo(geo),"der.","right"]].forEach(([g,l,e])=>parte(clave,"musculo",d.region,g,`${d.es} (${l})`,`${d.en} (${e})`,capa===1?[.70,.25,.19]:MUS,capa));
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
    ...lados(s=>elip([s*2.85,160.6,8],[2.15,1.9,2.9])),...lados(s=>elip([s*2.4,160.7,5],[1.6,1.5,2.5])),...lados(s=>seg([s*2,160.9,4.4],[s*1,161.2,1.5],.55,.25)),
    elip([0,157.9,7.6],[.85,1.5,3.4]),elip([0,156.7,7.8],[1.45,1,3.2]),elip([0,157.5,3.6],[1.25,1.75,3]),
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
  const nasal=s=>lamina([[s*.06,162.2,7.95],[s*.6,162.1,7.75],[s*.85,160,8.1],[s*.07,159.8,8.7]],.17);
  const huecoNasal=lados(s=>nasal(s)).flat();
  let primero=true;
  function pieza(reg,es,en,ficha,{suma,resta,corta,h=.2,k=1.25,color=HUESO,clave="craneo"}={}){
    const geo=mallar(suma||craneoBase,{resta:resta||[...huecos,...huecoNasal],corta:corta!==undefined?corta:region(reg),h,k:suma?.3:k,fino:true});
    // oscurece el fondo de las órbitas para dar profundidad
    geo.pos.forEach((q,i)=>{const d=Math.hypot((Math.abs(q[0])-2.7)/2.3,(q[1]-160.65)/2.05);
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
    parte("craneo","detalle","cabeza",mallar(dientes(154.4,8.05,.42,-1.3).slice(a,b),{h:.1,k:.03,fino:true}),`Dientes superiores, lado ${l}`,"Upper teeth",DIENTE);
    Object.assign(partes.at(-1),{sigue:[`Maxilar ${l}`],gc:"craneo",nc:"Cráneo",ne:"Skull"});
  });

  hueso("mandibula","cabeza",mallar([
    ...lados(s=>cv([[s*5,158.2,.6],[s*4.9,155.5,.2],[s*4.6,152.6,.9],[s*3.4,151.5,4],[0,151,7]],[.65,.7,.85,.75,.85])),
    ...lados(s=>lamina([[s*5,157.4,.3],[s*4.7,152.8,.6],[s*4,152.3,3.4],[s*4.5,155.2,2.8],[s*4.8,157.6,2.4]],.32)).flat(),
    cv([[-3.9,152.6,3.6],[-2.2,152.4,6.3],[0,152.2,7.2],[2.2,152.4,6.3],[3.9,152.6,3.6]],[.55,.75,.85,.75,.55]),
    elip([0,151.2,7],[2.7,.8,.9]),cv([[-3.3,153,4.4],[-2,153,6.6],[0,153,7.4],[2,153,6.6],[3.3,153,4.4]],[.42,.4,.42,.4,.42],6)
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
  /* Superficie del hueso vista desde un centro: sirve para "vestir" cráneo y tórax */
  function mapa(pts,coord,nu,nv,dil){
    let G=new Float32Array(nu*nv);
    pts.forEach(p=>{const [u,v,r]=coord(p);const i=((Math.floor(u*nu)%nu)+nu)%nu,j=Math.floor(v*nv);if(j>=0&&j<nv&&r>G[j*nu+i])G[j*nu+i]=r});
    const pasada=(f)=>{const N=new Float32Array(nu*nv);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const l=[];for(let b=-dil;b<=dil;b++)for(let a=-dil;a<=dil;a++){const jj=j+b;if(jj<0||jj>=nv)continue;l.push(G[jj*nu+(i+a+nu)%nu])}N[j*nu+i]=f(l)}G=N};
    pasada(l=>Math.max(...l));
    for(let k=0;k<2;k++)pasada(l=>{const q=l.filter(x=>x>0);return q.length?q.reduce((a,b)=>a+b,0)/q.length:0});
    return (u,v)=>{const x=u*nu-.5,y=Math.max(0,Math.min(nv-1.001,v*nv-.5)),i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,g=(i,j)=>G[j*nu+((i%nu)+nu)%nu];
      return g(i,j)*(1-a)*(1-b)+g(i+1,j)*a*(1-b)+g(i,j+1)*(1-a)*b+g(i+1,j+1)*a*b};
  }
  const vert=f=>partes.filter(f).flatMap(p=>p.geo.pos);
  const CC=[0,159,0];
  const cCab=p=>{const d=sub(p,CC),r=Math.hypot(...d);return [Math.atan2(d[0],d[2])/(2*Math.PI)+.5,Math.asin(d[1]/(r||1))/Math.PI+.5,r]};
  const mCab=mapa(vert(p=>(p.clave==="craneo"||p.clave==="mandibula")&&p.es!=="Esfenoides"&&p.es!=="Etmoides"),cCab,96,48,1);
  const enCara=(p,off)=>{const [u,v,r]=cCab(p),R=mCab(u,v)||r;return add(CC,mul(norm(sub(p,CC)),R+off))};
  const cTor=p=>[Math.atan2(p[0],p[2]+1.5)/(2*Math.PI)+.5,(p[1]-94)/64,Math.hypot(p[0],p[2]+1.5)];
  const mTor=mapa(vert(p=>["costilla","esternon","toracica","lumbar","cervical"].includes(p.clave)||(p.clave==="escapula")),cTor,80,64,2);
  const enTorso=(p,off,peso)=>{const [u,v,r]=cTor(p),R=mTor(u,v);if(!R||peso<=0)return p;
    const rr=Math.max(r,r+(R+off-r)*peso),k=rr/(r||1);return [p[0]*k,p[1],(p[2]+1.5)*k-1.5]};

  /* Manto muscular: filas de puntos desde el origen (s=0) hasta la inserción (s=1) */
  function manto(filasC,{g=1,S=48,M=26,nf=9,tend=[.04,.9],centro=p=>[0,p[1],-1.5],envolver=null,anillo=false,surco=.2}={}){
    const base=[];
    for(let i=0;i<=M;i++){const s=i/M,f=[];for(let j=0;j<=S;j++){const t=j/S,col=filasC.map(c=>curvaP(c,t));let q=col.length>2?curvaP(col,s):add(col[0],mul(sub(col[1],col[0]),s));
      if(envolver)q=envolver(q,s,t);f.push(q)}base.push(f)}
    const filas=[],ext=[];
    for(let i=0;i<=M;i++){const s=i/M,fu=[],de=[],eu=[],ed=[];
      for(let j=0;j<=S;j++){const t=j/S,q=base[i][j],dt=sub(base[i][Math.min(S,j+1)],base[i][Math.max(0,j-1)]),ds=sub(base[Math.min(M,i+1)][j],base[Math.max(0,i-1)][j]);
        let n=norm(cross(dt,ds));const fuera=sub(q,centro(q));if(n[0]*fuera[0]+n[1]*fuera[1]+n[2]*fuera[2]<0)n=mul(n,-1);
        const borde=anillo?1:Math.pow(Math.max(0,Math.sin(Math.PI*(.015+.97*t))),.4);
        const largo=Math.pow(Math.max(0,Math.sin(Math.PI*(.05+.9*s))),.55);
        const fase=(anillo?s*nf*.55:t*nf*.55),haz=1-surco+surco*Math.pow(Math.abs(Math.sin(Math.PI*fase+.35*Math.sin(s*5+t*3))),.45);
        const h=.1+g*borde*largo*haz;
        fu.push(add(q,mul(n,h)));de.push(add(q,mul(n,-.12)));
        const e=anillo?[Math.min(12.6,s*nf*.5),.5]:[Math.min(12.6,t*nf*.5),.2+.6*cl((s-tend[0])/(tend[1]-tend[0]))-(s<tend[0]?.2*(1-s/Math.max(tend[0],.01)):0)+(s>tend[1]?.2*cl((s-tend[1])/(1.001-tend[1])):0)];
        eu.push(e);ed.push(e)}
      filas.push(fu.concat(de.reverse()));ext.push(eu.concat(ed.reverse()))}
    return malla(filas,ext);
  }
  const cara=(filas,{off=.12,...o}={})=>manto(filas,{S:36,M:18,surco:.28,centro:()=>CC,envolver:q=>enCara(q,off),...o});
  const torso=(filas,{off=.5,peso=()=>1,...o}={})=>manto(filas,{envolver:(q,s,t)=>enTorso(q,off,peso(s,t)),...o});
  function anillo(c,r0,r1,z,o){const el=(r,dz)=>[...Array(13)].map((_,i)=>{const a=i/12*Math.PI*2;return [c[0]+Math.cos(a)*r[0],c[1]+Math.sin(a)*r[1],z+dz]});
    return cara([el(r0,.2),el([(r0[0]+r1[0])/2,(r0[1]+r1[1])/2],0),el(r1,-.4)],{anillo:true,M:16,S:48,centro:()=>CC,...o})}
  const h2=(a,ra,b,rb,pl=.75)=>unir(huso(a,ra,pl),huso(b,rb,pl));

  /* Cara y cabeza */
  musculo("frontal",cara([[[.15,163,7.9],[2.6,163.9,8],[5.2,163,6]],[[.15,167,7.6],[3,167.5,7],[5.4,166,5]],[[.15,171.5,3.5],[2.8,171.3,3],[4.8,169.5,2.5]]],{g:0.7,nf:14,tend:[.02,.82],off:.18}),2);
  musculo("occipital",cara([[[.3,160.5,-9],[3,161,-8.4],[5.4,160.5,-6]],[[.3,166,-9.5],[3.2,166,-9],[5.8,165,-6.5]]],{g:0.63,nf:12,tend:[.02,.75],off:.15}),2);
  musculo("temporal",cara([[[5,165,5],[5.8,170,2],[6,170.5,-1.5],[6.5,166,-5]],[[6.5,162,4.3],[7,165,2],[7,165,-.5],[7,162,-2.5]],[[5.6,159.4,3.4],[6,159.4,2.7],[6,159.4,2],[6,159.6,1.2]]],{g:0.77,nf:18,tend:[0,.72],off:.15}),2);
  musculo("orbicular",anillo([2.55,160.9],[1.25,.62],[2.75,2.3],7.6,{g:0.588,nf:9,off:.3}),2);
  musculo("procero",cara([[[.1,159.8,8.6],[.55,159.8,8.4]],[[.1,163.6,7.9],[.95,163.5,7.8]]],{g:0.49,nf:4,off:.42}),2);
  musculo("nasal",cara([[[1.9,157.2,7.3],[1.5,158.6,7.4]],[[.12,159,8.6],[.12,160,8.6]]],{g:0.392,nf:4,off:.3,tend:[0,.7]}),2);
  musculo("elevador",cara([[[1.15,159,7.6],[2.3,158.8,7.4],[3.2,158.8,6.8]],[[.95,156.5,8],[1.8,156.4,7.8],[2.6,156.6,7.2]],[[.7,154.9,8.4],[1.3,154.8,8.2],[2,154.6,7.8]]],{g:0.63,nf:7,off:.3,tend:[0,.97]}),2);
  musculo("cigomaticomenor",cara([[[3.5,159,6.4],[4.1,158.8,6]],[[2.9,156.8,7.2],[3.4,156.4,6.8]],[[2.1,154.7,7.8],[2.55,154.5,7.4]]],{g:0.532,nf:3,off:.55}),2);
  musculo("cigomatico",cara([[[4.7,158.8,5.4],[5.6,158.4,4.5]],[[3.9,156.4,6.4],[4.7,155.9,5.6]],[[2.8,154.4,7.4],[3.2,153.8,6.9]]],{g:0.77,nf:4,off:.6}),2);
  musculo("buccinador",cara([[[5,156.6,3.6],[5,155,3.6],[4.8,153.4,3.6]],[[3.9,155.6,6],[4,154.2,5.8],[3.7,152.9,5.8]],[[2.9,154.5,7.2],[3,153.9,7.2],[2.9,153.3,7.2]]],{g:0.49,nf:7,off:.1,tend:[0,1]}),1);
  musculo("risorio",cara([[[5.2,155.6,3.8],[5.2,154.6,3.8]],[[3.1,154.1,7.1],[3.1,153.6,7.1]]],{g:0.392,nf:4,off:.7}),2);
  musculo("masetero",cara([[[3.7,158.5,5.4],[5.6,158.7,3],[6.2,159,1]],[[4.3,155.3,4.6],[5.4,155.4,2.6],[5.6,155.6,.8]],[[3.7,152,4],[4.9,152.3,2.2],[5,153,.5]]],{g:1.4,nf:9,off:.2,surco:.22,tend:[.05,.92]}),2);
  musculo("orbboca",anillo([0,153.85],[1.35,.18],[3.05,1.75],8.2,{g:0.84,nf:7,off:.5}),2);
  musculo("depresorangulo",cara([[[1.9,151.2,6.8],[4.1,151.4,5]],[[2.4,152.4,7.2],[3.4,152.5,6.4]],[[2.8,153.5,7.4],[3.2,153.6,7]]],{g:0.588,nf:5,off:.4,tend:[0,.95]}),2);
  musculo("depresorlabio",cara([[[1,151.1,7.6],[2.5,151.2,6.4]],[[.35,152.7,8.2],[1.7,152.6,7.6]]],{g:0.49,nf:4,off:.28}),2);
  musculo("mentoniano",cara([[[.12,150.7,8.1],[1.05,150.8,7.8]],[[.12,152.4,8.3],[.7,152.4,8.1]]],{g:0.7,nf:3,off:.2,tend:[0,.98]}),2);

  /* Cuello */
  musculo("ecm",h2([[1.5,142.8,6.8],[3,147,5],[4.6,152,1.8],[5.7,157.8,-2.6]],1.6,[[5,143.2,6.4],[4.6,147.5,3.8],[5,152.5,.6],[6,157.6,-3.2]],1.4,.72),2);
  musculo("esternohioideo",huso([[.85,142.8,6.2],[.8,146.5,4.2],[.9,150.2,4.4]],.8,.55),2);
  musculo("escaleno",h2([[1.6,151,-2],[3.4,147,-.8],[5,141.8,1.6]],.8,[[1.8,150,-3],[4.2,146,-2.4],[6.6,141.6,-1]],.75),1);

  /* Hombro y tórax */
  const hom=p=>[16,136,-2];
  musculo("pectoral",unir(
    torso([[[11,142.9,5.8],[7,142.4,7.6],[2.2,142,7]],[[15.5,141,5.2],[8,139,10],[1.2,139,8.4]],[[19.5,134.5,2.4],[18.6,132.8,2.6],[18,131.4,1.8]],[[21.2,130,.4],[21,128.8,.4],[20.8,127.8,0]]],{g:2.025,nf:9,S:40,off:1.1,peso:s=>1-s*1.5,tend:[0,.84]}),
    torso([[[1.4,141.2,7.8],[1,134,9.6],[.9,126.5,10.2]],[[7.5,139,10.4],[7.5,133,11.4],[7,126,11]],[[15.6,136,6.6],[15,131.5,6.8],[13.6,128,6.6]],[[20.4,135.6,.8],[20.6,133.6,.8],[20.4,131.4,.4]]],{g:2.7,nf:16,S:56,off:1.2,peso:s=>1-s*1.45,tend:[0,.86]}),
    torso([[[1,126,10.2],[3.5,123,10.8],[8,121.2,9.6]],[[7,126.4,10.8],[9,124,10.8],[11.5,122.8,8.6]],[[20.2,136.4,.4],[20,135,.6],[19.6,133.8,.6]]],{g:1.35,nf:8,S:30,off:.9,peso:s=>1-s*1.5,tend:[0,.84]})),2);
  musculo("deltoides",unir(
    manto([[[10.6,144,4],[13,144.6,2.4],[16.6,145.2,.8]],[[14.6,139.6,4.6],[18.8,140.2,3.9],[22.6,141,1.8]],[[19.6,132.4,2.2],[21.8,132.6,2],[23.4,133,.8]],[[22,124.6,-.4],[22.5,124.4,-.8],[23,124.6,-1.2]]],{g:1.823,nf:8,S:30,M:30,centro:hom,surco:.3,tend:[.03,.84]}),
    manto([[[16.8,145.4,.5],[18.9,145.6,-1.6],[17.8,145,-4]],[[22.8,141.2,1.4],[24.4,141,-2.2],[22.2,141,-5.8]],[[23.6,133,.6],[24.6,133,-2],[23,133,-4.6]],[[23,124.6,-1],[23.2,124.2,-1.8],[22.8,124.6,-2.6]]],{g:1.823,nf:9,S:30,M:30,centro:hom,surco:.32,tend:[.03,.85]}),
    manto([[[17.4,144.8,-4.4],[13.6,142.6,-10],[9.6,139.6,-12.4]],[[22,141,-6.2],[18.4,138,-9],[13.6,136,-11.6]],[[22.8,133,-4.8],[21,131.6,-5.8],[19,130.6,-7]],[[22.7,124.6,-2.8],[22.2,124.4,-3],[21.7,124.6,-3]]],{g:1.552,nf:8,S:30,M:30,centro:hom,surco:.28,tend:[.1,.84]})),2);
  musculo("trapecio",torso([[[.35,157,-8.4],[.35,149,-8],[.35,143,-9.8],[.35,134,-12.4],[.35,126,-12.6],[.35,116,-10.6]],[[3,153.6,-6.6],[6.5,147.5,-6.2],[8,142.6,-11],[4.6,135,-13],[3,128,-12.8],[1.8,119,-11.4]],[[6,147,-3],[13,146,-4.4],[15,142.4,-10],[9.6,139.6,-13],[7.4,137.4,-13.2],[5.6,135.6,-13]],[[8.5,143.6,4],[17.6,145.6,-1.8],[16.4,143.6,-8.8],[11,141.2,-13],[8.2,139.2,-13.4],[6.4,138,-13.2]]],{g:1.552,nf:24,S:70,M:28,off:.9,peso:(s,t)=>t<.12?0:1-s*.9,tend:[.07,.93],surco:.16}),2);
  musculo("infraespinoso",manto([[[6.4,137.6,-12.6],[6.8,132,-12.8],[8.8,126.4,-12]],[[11,139,-12.4],[11.8,134,-12.2],[11.8,130,-11]],[[17.8,141.8,-5.4],[18.8,139.6,-5.2],[18.4,137,-5.6]]],{g:1.485,nf:10,S:30,centro:()=>[10,134,0],tend:[0,.86]}),1);
  musculo("redondo",huso([[8.6,125.6,-12.2],[13,128.6,-9.6],[17,133,-5],[20,134,-2]],1.7,.7),2);
  musculo("dorsal",torso([[[.5,128,-12.2],[.7,118,-10.4],[1.4,108,-9],[4,103,-9.4],[10.5,108,-7]],[[7,129,-13],[8,121,-12],[9,114,-10.6],[10.5,111,-9],[12.8,112,-4]],[[13.6,129.4,-10],[14,126,-9],[14.4,122,-7.6],[14.4,119,-6],[14,118,-2]],[[19.4,135,-2.4],[19.2,134,-2.8],[18.8,133,-3.2],[18.4,132,-3.4],[18,131,-3]]],{g:1.282,nf:22,S:60,M:30,off:.65,peso:s=>1-s*1.35,tend:[.12,.88],surco:.18}),2);
  musculo("serrato",unir(...[0,1,2,3,4,5].map(i=>{const y=134.5-i*3.5,x=11.2+Math.min(i,3)*.5;
    return torso([[[x-2.6,y-1.4,8],[x-2.8,y-3.6,7.8]],[[x+1.6,y+.2,3.4],[x+1.6,y-2.8,3.4]],[[x+1.4,y+3.4-i*.2,-3],[x+1.4,y+.6,-3]]],{g:1.35,nf:3,S:12,M:18,off:.55,surco:.3,tend:[0,.97]})})),2);

  /* Abdomen y espalda */
  const abd=(y0,y1)=>{const z=y=>y>115?10.2+(122-y)*.0:y>98?9.6+(y-98)*.035:7.6+(y-89)*.22,w=y=>y>108?6.4:y>98?6:2.6+(y-89)*.38;
    const fila=y=>[[.45,y,z(y)+.7],[w(y)*.5,y,z(y)+.55],[w(y),y,z(y)-.9]];return manto([fila(y0),fila((y0+y1)/2),fila(y1)],{g:1.25,nf:7,S:22,M:16,surco:.14,tend:[.05,.95]})};
  musculo("recto",unir(abd(89,101.3),abd(101.8,108.2),abd(108.7,115.2),abd(115.7,122.6)),2);
  musculo("oblicuo",torso([[[7.4,124,9],[11.6,123,6],[13.6,118,1],[13,114,-5]],[[7,115,9.8],[11,113,7.6],[13.8,111,2.4],[13.6,111,-3]],[[6.4,106,9.2],[7.6,99,8.2],[12,104,5.4],[13.6,108,-.6]]],{g:.85,nf:18,S:44,off:.35,peso:s=>1-s*1.2,tend:[0,.8],surco:.18}),2);
  musculo("erector",h2([[2.4,148,-6],[3.2,134,-10.2],[3.4,118,-9.4],[3,100,-7.6]],1.8,[[4.6,140,-8.4],[5.8,128,-10],[5.4,114,-8.6],[4.4,101,-8]],1.6,.65),1);

  /* Brazo */
  musculo("biceps",h2([[17.6,141,.2],[19.6,135,1.8],[21.8,126,2.4],[23,116,2.4],[24.8,104.4,.2]],2,[[16.4,140.6,1.8],[18.2,132,1.8],[20.4,123,2.4],[21.8,115,1.8],[24.4,104.6,.2]],1.9,.85),2);
  musculo("triceps",unir(huso([[16.4,137.6,-4.4],[18.2,130,-6.2],[20.4,120,-5.6],[22,110,-4]],2.2),huso([[20.4,137,-4],[23.2,128,-4.6],[23.4,119,-4],[22.4,110,-3.8]],1.8),huso([[20,124,-3.6],[21,117,-4.4],[22,108.6,-3.8]],1.4)),2);
  musculo("braquial",huso([[21,125,-1],[21.8,117,.2],[22.4,109,.4],[22.6,104,-.6]],1.8),1);
  musculo("braquiorradial",huso([[24.5,115,-1],[26.4,106,.8],[28,96,1.6],[29,85,1.4]],1.45),2);
  musculo("palma",huso([[28.3,82,1.4],[29.8,78,2.2],[31.5,74,3.2]],1,.6),2);
  musculo("tfl",huso([[13.4,103,4],[15.8,94,3],[16,85,1],[13.5,60,-.5],[12.8,45,-.5]],1.55,.45),2);
  musculo("sartorio",huso([[13.2,103,5],[10.5,90,7],[6,72,4.5],[5.6,54,0],[8,42,2]],1,.55),2);
  musculo("gracil",huso([[1.6,87,4.5],[3.8,72,1],[5.5,56,-1.5],[8,42,1]],.85,.6),2);
  musculo("peroneos",huso([[14,42,-1.5],[13.8,32,-.6],[12.8,18,-1.4],[12,7,-2],[13,3.5,3]],1.05),2);
  musculo("extdedos",huso([[11.8,42,1],[11.8,30,2],[10.6,14,2],[10.2,5,5],[10.5,2.8,11]],.9),2);
  musculo("iliopsoas",huso([[3,116,-3],[6.5,103,1],[10.5,94,4],[13,85,0]],2.4),1);
  musculo("flexores",huso([[21,109,0],[23.6,101,1.8],[25.8,91,2],[27,82,2]],2),2);
  musculo("extensores",huso([[26,109.5,-2],[27.2,101,-2],[27.8,91,-1],[28,82,-.6]],1.7),2);
  musculo("gluteomedio",abanico([[5,106,-8],[11,109.5,-5],[15,105,2]],[[15,90,-3],[16.3,90,-1],[15.5,89,1]],1.6),1);
  musculo("gluteomayor",huso([[3,103,-8],[9,96,-10.5],[13,88,-7],[14,78,-2]],5.4,.6),2);
  musculo("cuadriceps",unir(huso([[11.5,99,4],[12.3,84,6],[11,67,5.6],[9.8,50.5,4.2]],2.8),huso([[15.5,87,0],[16,75,2],[13.5,60,2.4],[11,50,3.4]],2.6),huso([[11,80,2],[8,67,3.5],[7.4,56,3],[8.8,50,3.4]],2.2)),2);
  musculo("aductores",huso([[3,89,3],[6.5,80,1],[8.8,68,0],[8,50,-1]],2.8,.8),1);
  musculo("isquios",unir(huso([[6,86,-4],[13,72,-4],[13.5,58,-3.5],[13,44,-2.6]],2.4),huso([[5.5,86,-4],[7.8,72,-5],[7,58,-4],[8,43,-2]],2.3)),2);
  /* Mano */
  musculo("tenar",huso([[27.4,80.2,2.1],[29.4,78,2.7],[31,74.8,2.9]],1.05,.7),2);
  musculo("hipotenar",huso([[25.6,80,2.1],[25.1,77.2,2.2],[25.1,74,2],[25.2,73,1.8]],.75,.7),2);
  musculo("interoseos",unir(...[29.3,28.2,27,25.9].map((x,i)=>huso([[x,79.2,-.2],[x-.1,75.8,-.3],[x-.2-i*.05,72.6,-.1]],.36,.7))),1);
  /* Pie */
  musculo("abd_hallux",huso([[8.1,3.2,-4.4],[7.1,2.5,-.2],[6.5,1.9,5.2],[6.6,1.4,9.4]],1.25,.55),2);
  musculo("abd_quinto",huso([[11.9,2.4,-4.3],[13.4,1.7,1],[13.9,1.4,6.2]],.95,.6),2);
  musculo("ext_corto",huso([[11.8,6.4,1.4],[10.6,5.4,5],[9.4,3.9,9.2]],1,.5),2);
  musculo("interoseos_pie",unir(...[7.9,9.1,10.3,11.5].map((x,i)=>huso([[x,5.2-i*.3,4.6],[x-.05,3.8-i*.2,8.6],[x-.1,2.6,11.6-i*.4]],.38,.7))),1);
  musculo("tibial",huso([[11,43,1.6],[11.3,33,2.8],[10,20,2],[7.5,6,3]],1.5),2);
  musculo("soleo",huso([[11,40,-3],[10.6,30,-3.6],[9.8,18,-3],[9.6,5,-5]],2.4),1);
  musculo("gemelos",unir(huso([[11.5,50,-3],[12.2,38,-5.4],[10.5,24,-3.8],[9.8,5,-5.6]],2.1),huso([[8,50,-3],[7.4,37,-5.6],[9,24,-3.8],[9.8,5,-5.6]],2.3)),2);

  /* Aponeurosis del cráneo, ojos, nariz y orejas (solo cuerpo muscular) */
  const GAL=[.84,.76,.68];
  const extraM=(clave,tipo,geo,es,color)=>parte(clave,tipo,"cabeza",geo,es,es,color,2);
  extraM("galea","adorno",cara([[[-4.8,169.5,2.4],[-3,171.3,2.8],[0,172,3],[3,171.3,2.8],[4.8,169.5,2.4]],[[-5.8,171,-2],[-3.2,173,-2],[0,173.5,-2],[3.2,173,-2],[5.8,171,-2]],[[-5.6,166,-7],[-3,166.6,-9.4],[0,167,-10],[3,166.6,-9.4],[5.6,166,-7]]],{g:.12,off:.05,nf:12,surco:.1,tend:[.99,1]}),"Aponeurosis epicraneal",GAL);
  [1,-1].forEach(s=>{
    extraM("ojo","adorno",mallar([elip([s*2.5,160.85,6.45],[1.32,1.1,1.25])],{h:.14,fino:true}),"Ojo",[.93,.93,.95]);
    extraM("iris","adorno",mallar([elip([s*2.45,160.85,7.62],[.47,.47,.16])],{h:.07,fino:true}),"Iris",[.18,.40,.62]);
    extraM("oreja","adorno",mallar([cv([[s*6.6,160.6,-1],[s*7.4,160,-2.6],[s*7.5,158,-3],[s*6.9,156,-2],[s*6.5,155.8,-1]],[.35,.45,.45,.4,.45],6),elip([s*6.7,158,-2.2],[.25,1.8,1.2])],{h:.17,k:.4,fino:true,resta:[elip([s*7.2,158,-1.8],[.45,.8,.55])]}),"Oreja",[.78,.55,.47]);
  });
  extraM("narizc","adorno",mallar([cv([[0,159.6,8.55],[0,157.9,9.35],[0,156.9,8.6]],[.28,.52,.3]),...[-1,1].map(s=>elip([s*.72,157.25,8.35],[.55,.45,.6])),...[-1,1].flatMap(s=>lamina([[s*.1,159.5,8.6],[s*1,157.6,7.7],[0,157.8,9.3]],.15))],{h:.12,k:.4,fino:true,resta:[-1,1].map(s=>elip([s*.45,156.75,8.6],[.25,.3,.4]))}),"Cartílagos nasales",[.80,.70,.66]);


  /* FASCIA: capa crema bajo los músculos (aponeurosis, línea alba, fascia lumbar, cabeza, tendones) */
  {const F=(es,en,geo,color=FASCIA)=>parte("fascia","fascia","tronco",geo,es,en,color,0);
   F("Fascia del tronco","Trunk fascia",mallar([elip([0,131,-1.5],[14.6,14,9.2]),elip([0,112,-1.5],[12.8,12,8.1]),elip([0,98,-1.5],[13.4,10,7.6]),
     elip([0,138,-1.5],[15,9,8]),...lados(s=>elip([s*5,93,-7],[4.6,4.6,3.6]))],{h:.7,k:2,fino:false}));
   F("Fascia del cuello","Neck fascia",mallar([seg([0,153,-3],[0,141,-3],3.5),seg([0,148,-1],[0,141,1],2.9),elip([0,143,-2],[8.5,3.2,6])],{h:.35,k:1.2}));
   F("Fascia de la cabeza","Head fascia",mallar([...craneoBase.map(x=>x),...lados(s=>seg([s*5,157.3,.6],[s*3.5,152.4,4.6],2.1)),elip([0,152.4,5.6],[3.7,2.2,3.2])],{h:.32,k:1.4,fino:true}));
   const brazo=mallar([seg([17.4,138,-1],[24.3,107.3,-1.2],3.9,3.2),seg([24.3,107.3,-1.2],[27.4,81.4,1.2],3,1.7),elip([18,138,-1],[5.4,5,5.4]),
     elip([24.3,107.3,-1.2],[2.5,2.5,2.5])],{h:.55,k:1.2});
   F("Fascia del brazo izquierdo","Left arm fascia",brazo);F("Fascia del brazo derecho","Right arm fascia",espejo(brazo));
   const pierna=mallar([seg([10.6,91.8,.8],[9.9,46.6,.4],5.6,3.9),seg([9.9,46.6,.4],[9.6,7,.4],3.2,1.6),elip([9.9,46.6,.4],[3.3,2.8,3.3]),
     elip([9.7,6.2,.4],[2.5,1.4,2.4])],{h:.55,k:1.2});
   F("Fascia de la pierna izquierda","Left leg fascia",pierna);F("Fascia de la pierna derecha","Right leg fascia",espejo(pierna));
   const mF=[],fa=(a,b,r)=>{r*=1.65;mF.push(seg(a,b,r*.62,r*.55),elip(a,[r,r*.78,r*.85]),elip(b,[r*.86,r*.7,r*.75]))};
   [[31.9,75,3.1],[30,72.7,1.4],[28.4,72.2,1.2],[26.8,72.6,1],[25.3,73.3,.8]].forEach((q,i)=>{
     fa([[29.9,79.4,1],[28.9,79.2,.9],[27.8,79.2,.9],[26.7,79.3,.9],[25.6,79.3,.8]][i],q,.58);
     let a=[q[0]+(i?0:.25),q[1]-.9,q[2]+(i?0:.1)];
     (i?[3,2.1,1.3]:[2.6,1.7]).forEach((l,j)=>{const b=[a[0]+(i?(i<2?.18:i>2?-.05:.05):.6),a[1]-l,a[2]+.18];fa(a,b,.46-j*.06);a=[b[0],b[1]-.62,b[2]+.05]});});
   mF.push(elip([27.7,77,1.1],[3.1,3.9,1.5]),elip([27.2,81.3,1],[2.5,1.4,1.6]),elip([30,77,1.4],[1.6,2.6,1.2]));
   const mano=mallar(mF,{h:.2,k:.5});
   F("Mano izquierda (fascia)","Left hand fascia",mano);F("Mano derecha (fascia)","Right hand fascia",espejo(mano));
   const pF=[],hF=(a,b,r)=>{r*=1.4;pF.push(seg(a,b,r*.6,r*.52),elip(a,[r,r*.85,r*.8]),elip(b,[r*.88,r*.75,r*.7]))};
   [7,8.8,10.2,11.5,12.8].forEach((x,i)=>{const fin=[6.5+i*1.85,1.35,13.4-i*.95];
     hF([x,3.4-i*.22,7],fin,i?.62:1);let a=[fin[0]+i*.03,1.2,fin[2]+(i?.9:1.25)];
     (i?[1.4,.7,.5]:[2.3,1.4]).forEach(l=>{const b=[a[0]+i*.07,Math.max(.75,a[1]-.12),a[2]+l];hF(a,b,i?.43:.78);a=[b[0],b[1],b[2]+.55]})});
   pF.push(elip([9.8,3.3,.8],[3.5,2.7,6.2]),elip([9.7,3.1,-4.3],[2.8,2.9,2.6]),elip([9.9,5.2,-.6],[3,2.2,3]));
   const pie=mallar(pF,{h:.22,k:.5});
   F("Pie izquierdo (fascia)","Left foot fascia",pie);F("Pie derecho (fascia)","Right foot fascia",espejo(pie));
   /* retináculos (bandas blancas de muñeca y tobillo) */
   const rm=mallar([elip([26.9,81.3,1],[2.9,.5,2.2])],{h:.12,fino:true,resta:[elip([26.9,81.3,1],[2.3,2,1.7])]});
   F("Retináculo de la muñeca","Wrist retinaculum",rm);F("Retináculo de la muñeca","Wrist retinaculum",espejo(rm));
   const ra=mallar([elip([9.9,7.8,.3],[3.9,.6,3.4])],{h:.12,fino:true,resta:[elip([9.9,7.8,.3],[3.2,2.2,2.7])]});
   F("Retináculo del tobillo","Ankle retinaculum",ra);F("Retináculo del tobillo","Ankle retinaculum",espejo(ra));
   /* ojos cerrados: párpado y línea de cierre */
   [1,-1].forEach(s=>{
     F("Párpado","Eyelid",mallar([elip([s*2.85,160.6,7.2],[1.9,1.35,1.5])],{h:.13,fino:true}),[.88,.66,.58]);
     F("Línea del párpado","Eyelid line",mallar([cv([[s*1.15,160.5,8.15],[s*2.85,160.12,8.78],[s*4.55,160.5,8.15]],[.1,.17,.1],6)],{h:.07,fino:true}),[.36,.16,.13]);
   });
  }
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
    {id:"huesos",titulo:"ESQUELETO",sub:"Reparos y fisiología de cada hueso",f:p=>p.tipo!=="musculo"&&p.tipo!=="adorno"&&p.tipo!=="fascia",capas:0},
    {id:"componentes",titulo:"ARTICULACIONES",sub:"Componentes de huesos y articulaciones",f:p=>p.tipo!=="musculo"&&p.tipo!=="adorno"&&p.tipo!=="fascia",capas:0}
  ];
  return {partes,MODELOS};
}
let _cuerpo=null;
const cuerpo=()=>_cuerpo||(_cuerpo=construirModelo());
