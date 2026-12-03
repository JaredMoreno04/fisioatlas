/* ===== MODELO 3D DEL CUERPO (generado con matemáticas, sin archivos externos) =====
   Unidades aproximadas en cm. Y = arriba, Z = frente, X = izquierda del paciente. */
const Modelo = (() => {
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>{const l=Math.hypot(...a)||1;return mul(a,1/l)};

  function malla(filas){ // filas de puntos -> triángulos con normales suaves
    const pos=[],idx=[],n=filas[0].length;
    filas.forEach(f=>f.forEach(p=>pos.push(p)));
    for(let i=0;i<filas.length-1;i++)for(let j=0;j<n;j++){
      const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n; idx.push(a,b,c,b,d,c);
    }
    return {pos,idx};
  }
  // Curva suave (Catmull-Rom) por varios puntos
  function curva(pts,t){
    const s=pts.length-1, i=Math.min(Math.floor(t*s),s-1), u=t*s-i;
    const p0=pts[Math.max(i-1,0)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(i+2,s)];
    return [0,1,2].map(k=>.5*(2*p1[k]+(p2[k]-p0[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u*u+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*u*u*u));
  }
  // Tubo con radio variable; "plano" aplasta la sección
  function tubo(pts,radios,plano=1,seg=18,lados=10){
    const filas=[]; let u=null;
    const rad=t=>{const s=radios.length-1,i=Math.min(Math.floor(t*s),s-1),f=t*s-i;return radios[i]*(1-f)+radios[i+1]*f};
    for(let i=-1;i<=seg+1;i++){
      const t=Math.max(0,Math.min(1,i/seg)), c=curva(pts,t);
      const d=norm(sub(curva(pts,Math.min(1,t+.01)),curva(pts,Math.max(0,t-.01))));
      if(!u) u=norm(cross(d,Math.abs(d[2])<.9?[0,0,1]:[1,0,0]));
      u=norm(sub(u,mul(d,u[0]*d[0]+u[1]*d[1]+u[2]*d[2])));
      const v=cross(d,u), r=(i<0||i>seg)?.01:rad(t);
      filas.push([...Array(lados)].map((_,j)=>{const a=j/lados*Math.PI*2;
        return add(c,add(mul(u,Math.cos(a)*r),mul(v,Math.sin(a)*r*plano)))}));
    }
    return malla(filas);
  }
  function elipsoide(c,r,n=12,m=18){
    const filas=[];
    for(let i=0;i<=n;i++){const a=-Math.PI/2+Math.PI*i/n;
      filas.push([...Array(m)].map((_,j)=>{const b=j/m*Math.PI*2;
        return [c[0]+r[0]*Math.cos(a)*Math.cos(b),c[1]+r[1]*Math.sin(a),c[2]-r[2]*Math.cos(a)*Math.sin(b)]}));
    }
    return malla(filas);
  }
  // Lámina: superficie entre dos bordes curvos (huesos y músculos planos)
  function lamina(bordeA,bordeB,grosor,n=12){
    const filas=[];
    for(let i=0;i<=n;i++){const t=i/n,a=curva(bordeA,t),b=curva(bordeB,t);
      const fr=[],at=[];
      for(let j=0;j<=6;j++){const p=add(a,mul(sub(b,a),j/6));
        const t2=Math.min(1,t+.05),t1=Math.max(0,t-.05);
        const nn=norm(cross(sub(curva(bordeA,t2),curva(bordeA,t1)),sub(b,a)));
        fr.push(add(p,mul(nn,grosor/2)));at.push(add(p,mul(nn,-grosor/2)));}
      filas.push(fr.concat(at.reverse()));
    }
    return malla(filas);
  }
  const unir=(...ms)=>{const r={pos:[],idx:[]};ms.forEach(m=>{const o=r.pos.length;r.pos.push(...m.pos);m.idx.forEach(i=>r.idx.push(i+o))});return r};
  const espejo=m=>({pos:m.pos.map(p=>[-p[0],p[1],p[2]]),idx:m.idx});

  const partes=[];
  const HUESO=[.86,.83,.75], CART=[.62,.74,.82], LIG=[.45,.80,.88], MUS=[.72,.27,.24];
  function parte(clave,tipo,region,geo,es,en,color,capa=0){
    partes.push({id:partes.length+1,clave,tipo,region,geo,es,en,color,capa});
  }
  function hueso(clave,region,geo,es,en){const d=HUESOS[clave];parte(clave,"hueso",region,geo,es||d.es,en||d.en,HUESO)}
  // Crea el lado izquierdo (x>0) y su reflejo derecho
  function par(clave,region,geo,es,en,genero="o"){
    const d=HUESOS[clave]; es=es||d.es; en=en||d.en;
    hueso(clave,region,geo,`${es}, izquierd${genero}`,`${en}, left`);
    hueso(clave,region,espejo(geo),`${es}, derech${genero}`,`${en}, right`);
  }
  function musculo(clave,geo,capa){
    const d=MUSCULOS[clave];
    [[geo,"izq.","left"],[espejo(geo),"der.","right"]].forEach(([g,l,e])=>parte(clave,"musculo",d.region,g,`${d.es} (${l})`,`${d.en} (${e})`,capa===1?[.60,.22,.22]:MUS,capa));
  }

  /* --- Cabeza --- */
  hueso("craneo","cabeza",unir(elipsoide([0,164,-.5],[7.4,7.2,8.8],18,26),elipsoide([0,158.5,4.2],[4.6,3.8,3.6]),
    tubo([[-5.5,157.5,2.5],[-6.2,157,5],[-3,157.2,7.4]],[.8,.8,.8]),tubo([[5.5,157.5,2.5],[6.2,157,5],[3,157.2,7.4]],[.8,.8,.8]),
    tubo([[-5,162.8,6.4],[-2.6,163.6,8.3],[0,162.6,8.2],[2.6,163.6,8.3],[5,162.8,6.4]],[.6,.7,.6])));
  [-2.6,2.6].forEach(x=>parte("craneo","detalle","cabeza",elipsoide([x,160.4,7.1],[1.8,1.6,1.1]),"Órbita","Orbit",[.12,.1,.09]));
  parte("craneo","detalle","cabeza",elipsoide([0,157.8,7.6],[1,1.5,.5]),"Abertura nasal","Nasal aperture",[.12,.1,.09]);
  hueso("mandibula","cabeza",unir(tubo([[-5.2,159,.2],[-4.9,153.5,.8],[-3.2,151.6,5],[0,151,7],[3.2,151.6,5],[4.9,153.5,.8],[5.2,159,.2]],[.7,1.1,1,1.2,1,1.1,.7],.8,30),
    tubo([[-3.4,154.9,4.8],[0,154.9,7.2],[3.4,154.9,4.8]],[.7,.7,.7])));

  /* --- Columna vertebral --- */
  const eje=[[0,156,-1.8],[0,150,-1],[0,143,-3],[0,134,-6.8],[0,124,-7.6],[0,115,-5],[0,106,-2.2],[0,99,-3.6]];
  const zEn=y=>{for(let i=0;i<eje.length-1;i++){const a=eje[i],b=eje[i+1];if(y<=a[1]&&y>=b[1])return a[2]+(b[2]-a[2])*(a[1]-y)/(a[1]-b[1])}return -3};
  let y=156; const vy={};
  [["cervical","C",7,1.45,1.35],["toracica","T",12,2.45,1.75],["lumbar","L",5,3.2,2.35]].forEach(([k,l,n,alto,r])=>{
    for(let i=1;i<=n;i++){
      const yy=y-alto/2, z=zEn(yy), w=r+(k==="toracica"?i*.04:0);
      hueso(k,"tronco",unir(elipsoide([0,yy,z],[w,alto*.40,w*.85],8,14),
        tubo([[0,yy,z-w*.6],[0,yy-.4,z-w-1.2],[0,yy-(k==="toracica"?1.8:.6),z-w-2.4]],[.65,.55,.35]),
        tubo([[-w-1.4,yy,z-1.3],[0,yy,z-w*.8],[w+1.4,yy,z-1.3]],[.35,.65,.35])),
        `Vértebra ${k==="toracica"?"torácica":k}, ${l}${i}`,`${HUESOS[k].en.replace(" vertebra","")} vertebra, ${l}${i}`);
      vy[l+i]=[yy,z];
      parte(k,"cartilago","tronco",elipsoide([0,y-alto,zEn(y-alto)],[w*.95,.3,w*.8],6,14),`Disco intervertebral bajo ${l}${i}`,`Intervertebral disc below ${l}${i}`,LIG);
      y-=alto;
    }
  });
  hueso("sacro","tronco",tubo([[0,y,-3.4],[0,y-4,-5.6],[0,y-8,-6.4],[0,y-11,-5.2]],[3.9,3.2,2,1],.5));
  hueso("coccix","tronco",tubo([[0,y-11,-5.2],[0,y-13,-4],[0,y-14.2,-2.6]],[.9,.6,.3]));
  parte("toracica","ligamento","tronco",tubo(eje.map(p=>[p[0],p[1],p[2]+2.2]),[.7,.9,1,1.2,1.4,1.5,1.4,1],.35,60),"Ligamento longitudinal anterior","Anterior longitudinal ligament",[.78,.84,.87]);

  /* --- Tórax --- */
  hueso("esternon","tronco",unir(tubo([[0,142.5,5.6],[0,139,7],[0,137.5,7.5]],[2.5,2,1.4],.35),tubo([[0,137.4,7.5],[0,131,9.3],[0,124.5,10]],[1.4,1.9,1.5],.35),tubo([[0,124.4,10],[0,121.5,9.6]],[.9,.3],.4)));
  const ancho=[6,8.8,10.6,11.9,12.8,13.4,13.8,13.8,13.4,12.6,11,9.5];
  for(let i=1;i<=12;i++){
    const [yy,z]=vy["T"+i], w=ancho[i-1], caida=3+Math.min(i,8)*.8;
    const pts=[[1.5,yy,z-1],[w*.55,yy-.3,z-2.6],[w*.95,yy-caida*.35,z+1],[w,yy-caida*.65,z+6]];
    let fin=null;
    if(i<=10){fin=[w*(i<8?.6:.75),yy-caida,i<8?8+i*.2:9.8-(i-7)*1.2];pts.push([w*.85,yy-caida*.9,fin[2]+1],fin);}
    else pts.length=i===11?4:3;
    par("costilla","tronco",tubo(pts,[.55,.65,.65,.6,.5],.75,24,8),`${i}.ª costilla`,`Rib ${i}`,"a");
    if(fin){
      const dest=i<=7?[1.3,142-(i-1)*3,6+Math.min(i,5)*.8]:[[3.5,121.5,9.5],[6,119.5,9.5],[8.5,117.5,9]][i-8];
      const g=tubo([fin,[(fin[0]+dest[0])/2,(fin[1]+dest[1])/2-1,(fin[2]+dest[2])/2+.8],dest],[.45,.45,.45],.75,10,8);
      [g,espejo(g)].forEach((m,s)=>parte("costilla","cartilago","tronco",m,`Cartílago costal ${i}, ${s?"derecho":"izquierdo"}`,`Costal cartilage ${i}`,CART));
    }
  }

  /* --- Cintura escapular y miembro superior --- */
  par("clavicula","superior",tubo([[1.8,142.5,6],[6,142.6,7],[11,143.8,2.5],[17,144.5,-1.5]],[1.1,.75,.7,1]),null,null,"a");
  par("escapula","superior",unir(
    lamina([[6,141,-9.5],[6.2,134,-12],[9,125,-11.5]],[[15.5,139.5,-4],[13.5,133,-9],[10,125,-11]],.7),
    tubo([[6.5,138,-11],[12,141,-9.5],[17,143.5,-5],[18,144,-1.5]],[.5,.8,1,1.1],.6),
    elipsoide([15.6,138,-3.2],[1.3,2.4,1.8]),tubo([[14.5,140.5,-4],[14,142,0],[16,141,1.5]],[.8,.65,.5])),null,null,"a");
  par("humero","superior",unir(elipsoide([18,139,-2],[2.6,2.6,2.6]),
    tubo([[19.2,138,-2],[20.5,128,-2.2],[21.6,118,-2],[22.8,110,-1.5],[23,108,-1.3]],[2.1,1.25,1.1,1.6,2],.85),
    tubo([[20.4,108,-1.5],[23,107.6,-1],[25.6,108,-1.5]],[1,1.35,1])));
  par("radio","superior",tubo([[24.6,106.5,-.8],[25.6,102,-.2],[27.3,94,.6],[28.2,86,1],[28.4,83.5,1]],[1.15,.75,.75,1.1,1.45],.8));
  par("cubito","superior",unir(elipsoide([22,108,-2.8],[1.2,1.7,1.3]),tubo([[22,107,-2],[23,100,-1.2],[24.6,92,-.2],[25.8,84,.4],[25.9,83.2,.4]],[1.35,.85,.65,.55,.8],.8)));
  const carpo=[];for(let f=0;f<2;f++)for(let c=0;c<4;c++)carpo.push(elipsoide([25.2+c*1.35+f*.2,81.9-f*1.5,.8],[.75,.8,.8],6,10));
  par("carpo","superior",unir(...carpo));
  const mano=[];
  [[31,74,3.2],[29.9,72.5,1.4],[28.3,72,1.2],[26.8,72.4,1],[25.4,73,.8]].forEach((p,i)=>{
    const o=[29.2-i*1,80,.8];
    mano.push(tubo([o,p],[.55,.42],1,6,7));
    let a=[p[0]+(i?0:.2),p[1]-.7,p[2]];
    (i?[3.3,2.4,1.8]:[2.8,2]).forEach(l=>{const b=[a[0]+(i?.12:.7),a[1]-l,a[2]+.15];mano.push(tubo([a,b],[.46,.3],1,4,7));a=[b[0],b[1]-.45,b[2]]});
  });
  par("mano","superior",unir(...mano));

  /* --- Pelvis y miembro inferior --- */
  par("coxal","inferior",unir(
    lamina([[3.5,104,-7],[8,108,-6],[13,107.5,-1],[13.5,102,4]],[[3.5,96,-6.5],[7,95,-4],[9.5,93,-1],[10,94,2]],1.1),
    tubo([[3.5,104.5,-7],[8,108.3,-6],[13,107.8,-1],[13.5,102,4]],[1.1,1,1,1]),
    elipsoide([9.8,92.5,0],[2.6,3,2.6]),
    tubo([[10,93,1],[5,90,5.5],[.5,89,6.8]],[1.7,1.1,1.5],.7),
    tubo([[9.5,91,-1],[7,84.5,-3.5],[4,84,0],[1,87.5,6]],[1.8,1.8,.8,1])));
  parte("coxal","cartilago","inferior",elipsoide([0,88.4,6.6],[.8,2,1.2]),"Sínfisis del pubis","Pubic symphysis",CART);
  par("femur","inferior",unir(elipsoide([9.6,91.8,.2],[2.4,2.4,2.4]),elipsoide([15,89.5,-1.2],[2,2.6,2]),
    tubo([[10,91.5,0],[14.3,88.5,-.8]],[1.5,1.9]),
    tubo([[14.6,89,-1],[13.6,78,.4],[11.6,64,1],[10,52,0],[9.8,49,0]],[2.4,1.6,1.45,2.3,2.9],.88),
    elipsoide([7.9,48.3,-.4],[2,2.2,2.8]),elipsoide([11.8,48.3,-.4],[2,2.2,2.8])),null,null,"o");
  par("rotula","inferior",elipsoide([9.8,48.8,4],[2.1,2.4,1.2]),null,null,"a");
  par("tibia","inferior",tubo([[9.6,45.6,0],[9.4,42,.2],[9,30,.4],[8.5,15,0],[8.2,9,0],[8,7.8,0]],[3.4,1.9,1.4,1.1,1.7,1.5],.82,24),null,null,"a");
  par("perone","inferior",tubo([[13,44,-1.8],[13,40,-1.6],[12.4,27,-1.4],[11.6,13,-1.2],[11.3,6,-1]],[1.2,.6,.55,.6,1.1]));
  par("tarso","inferior",unir(elipsoide([9.5,5.8,.4],[2,1.6,2.4]),elipsoide([9.8,3,-3],[1.9,2,3.6]),elipsoide([8.6,4.6,3.6],[1.9,1.4,1.3]),
    elipsoide([11.6,3.3,3.8],[1.4,1.4,2]),elipsoide([7.4,3.8,6],[.9,1.2,1.2]),elipsoide([9,3.9,6],[.9,1.2,1.2]),elipsoide([10.4,3.6,6],[.8,1.1,1.2])));
  const pie=[];
  [7,8.7,10.1,11.4,12.7].forEach((x,i)=>{const fin=[6.8+i*1.8,1.5,13.5-i*.9];
    pie.push(tubo([[x,3.4-i*.2,6.6],fin],[i?.55:.9,i?.45:.75],1,6,7),
    tubo([[fin[0],1.4,fin[2]+.8],[fin[0]+i*.15,1,fin[2]+(i?3.2:4.4)]],[i?.45:.85,i?.3:.55],1,5,7))});
  par("pie","inferior",unir(...pie));

  /* --- Ligamentos principales --- */
  const lig=(clave,region,pts,es,en,r=.5)=>{const g=tubo(pts,[r,r*.8,r],.5,10,8);
    [g,espejo(g)].forEach((m,s)=>parte(clave,"ligamento",region,m,`${es} (${s?"der.":"izq."})`,en,LIG))};
  lig("coxal","inferior",[[13.3,102,4],[7,94,6],[1.5,89.5,7]],"Ligamento inguinal","Inguinal ligament",.4);
  lig("femur","inferior",[[12.6,50,-.5],[13.5,46,-1],[13.2,43.5,-1.6]],"Ligamento colateral peroneo","Fibular collateral ligament");
  lig("tibia","inferior",[[7,50,0],[6.5,46,.2],[8,41,.6]],"Ligamento colateral tibial","Tibial collateral ligament");
  lig("rotula","inferior",[[9.8,46.8,4.1],[9.6,44,3],[9.4,42,2]],"Ligamento rotuliano","Patellar ligament",.9);
  lig("clavicula","superior",[[17,144.5,-1.5],[15.5,142,.5],[16,141,1.5]],"Ligamento coracoacromial","Coracoacromial ligament",.35);

  /* --- Músculos: capa 1 = profundos, capa 2 = superficiales --- */
  const huso=(pts,r,plano=.7)=>tubo(pts,[.35,r*.8,r,r*.7,.35],plano,18,12);
  const abanico=(a,b,g=.9)=>lamina(a,b,g);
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

  /* Modelos que aparecen en la biblioteca */
  const esq=p=>p.tipo!=="musculo";
  const columna=p=>["cervical","toracica","lumbar","sacro","coccix"].includes(p.clave);
  const tronco=p=>p.region==="tronco"||["clavicula","escapula","coxal","craneo","mandibula"].includes(p.clave);
  const cabeza=p=>p.region==="cabeza"||p.clave==="cervical";
  const supe=p=>p.region==="superior"||["pectoral","dorsal","trapecio"].includes(p.clave);
  const MODELOS=[
    {id:"cabeza-huesos",region:"cabeza",titulo:"CABEZA",sub:"Huesos y cuello",f:p=>cabeza(p)&&esq(p),capas:0},
    {id:"cabeza-musculos",region:"cabeza",titulo:"CABEZA",sub:"Músculos y huesos",f:cabeza,capas:2},
    {id:"tronco-musculos",region:"tronco",titulo:"TRONCO",sub:"Músculos y huesos",f:p=>tronco(p),capas:2},
    {id:"tronco-huesos",region:"tronco",titulo:"TRONCO",sub:"Huesos",f:p=>tronco(p)&&["hueso","detalle","cartilago"].includes(p.tipo),capas:0},
    {id:"tronco-ligamentos",region:"tronco",titulo:"TRONCO",sub:"Ligamentos y huesos",f:p=>tronco(p)&&esq(p),capas:0},
    {id:"columna",region:"tronco",titulo:"COLUMNA VERTEBRAL",sub:"Vértebras y discos",f:p=>columna(p)&&p.tipo!=="ligamento",capas:0},
    {id:"pelvis",region:"tronco",titulo:"PELVIS",sub:"Coxales y sacro",f:p=>["coxal","sacro","coccix"].includes(p.clave)&&p.tipo!=="ligamento",capas:0},
    {id:"completo",region:"tronco",titulo:"CUERPO COMPLETO",sub:"Esqueleto y músculos",f:p=>true,capas:0},
    {id:"superior-huesos",region:"superior",titulo:"MIEMBRO SUPERIOR",sub:"Huesos",f:p=>p.region==="superior"&&esq(p),capas:0},
    {id:"superior-musculos",region:"superior",titulo:"MIEMBRO SUPERIOR",sub:"Músculos y huesos",f:supe,capas:2},
    {id:"inferior-huesos",region:"inferior",titulo:"MIEMBRO INFERIOR",sub:"Huesos",f:p=>(p.region==="inferior"||p.clave==="sacro")&&esq(p),capas:0},
    {id:"inferior-musculos",region:"inferior",titulo:"MIEMBRO INFERIOR",sub:"Músculos y huesos",f:p=>p.region==="inferior"||p.clave==="sacro",capas:2}
  ];
  return {partes,MODELOS};
})();
