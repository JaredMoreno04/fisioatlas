/* ===== MOTOR 3D con WebGL puro: perspectiva, giro libre y zoom animado ===== */
class Visor3D {
  constructor(canvas,partes){
    this.canvas=canvas;
    const gl=this.gl=canvas.getContext("webgl",{antialias:true,alpha:true,preserveDrawingBuffer:true});
    if(!gl||!gl.getExtension("OES_element_index_uint"))throw new Error("Este navegador no soporta WebGL");
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
      if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
    const pr=gl.createProgram();
    gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec3 p,n;attribute vec2 e;uniform mat3 rot,obj;uniform vec3 centro,piv,desp;uniform vec2 esc,mover;uniform float dist;
      uniform vec4 kP[10],kA[10],kR1[10],kR2[10],kR3[10],kW[10];uniform vec4 anc;uniform vec3 gC,gT;uniform mat3 gR;uniform float gOn,hb;
      varying vec3 vn,vp;varying vec2 ve;
      float rampa(vec4 r,float W,vec3 v){if(W<=0.)return 1.;float t=clamp((dot(v,r.xyz)-r.w)/W+.5,0.,1.);return t*t*(3.-2.*t);}
      vec3 rotar(vec3 u,vec3 a,float c,float s){return u*c+cross(a,u)*s+a*dot(a,u)*(1.-c);}
      void main(){vec3 nn=n,pp=p+nn*hb;vec3 pw=anc.w>.5?anc.xyz:p;
      for(int i=0;i<10;i++){if(kW[i].z>.5){float w=kW[i].z>1.5?1.:rampa(kR1[i],kA[i].w,pw)*rampa(kR2[i],kW[i].x,pw)*rampa(kR3[i],kW[i].y,pw);float ph=w*kP[i].w,c=cos(ph),sn=sin(ph);
        pp=kP[i].xyz+rotar(pp-kP[i].xyz,kA[i].xyz,c,sn);nn=rotar(nn,kA[i].xyz,c,sn);}}
      vec3 mundo=obj*(pp-piv)+piv+desp;if(gOn>.5){mundo=gR*(mundo-gC)+gC+gT;nn=gR*nn;}vec3 q=rot*(mundo-centro);vn=rot*(obj*nn);vp=p;ve=e;float w=1.-q.z/dist;
      gl_Position=vec4(q.xy*esc+mover*w,-q.z/700.*w,w);}`));
    gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 vn,vp;varying vec2 ve;uniform vec3 color;uniform float alfa,plano,tipo,lampara,sel;
      float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float ruido(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){if(plano>.5){gl_FragColor=vec4(color,1.);return;}
        vec3 n=normalize(vn);if(tipo>.5&&tipo<2.5&&n.z<0.)n=-n;vec3 c=color;float ao=1.,brillo=.12,pot=22.;
        if(tipo>2.5){brillo=.8;pot=36.;}else if(tipo>.5){ /* músculo: fascículos marcados, fibras y tendones blancos */
          float f=ve.x*12.566+ruido(vp*1.3)*2.2;
          float fib=sin(f)*.5+sin(f*2.7+vp.y*.4)*.3;
          float ten=max(1.-smoothstep(.03,.2,ve.y),smoothstep(.8,.97,ve.y));
          float hendidura=1.-smoothstep(0.,.3,abs(sin(ve.x*3.14159+.5*sin(ve.y*6.+vp.y*.3))));
          c*=.82+.3*fib+.2*(ruido(vp*vec3(3.,.5,3.))-.5);
          c=mix(c,c*vec3(1.22,1.1,1.1)+vec3(.05,0.,0.),smoothstep(.25,.9,ve.y)*(1.-smoothstep(.55,.95,ve.y))*.35);
          c*=1.-.34*hendidura*(1.-ten);
          if(sel<.5)c=mix(c,(tipo>1.5?color:vec3(.93,.88,.8))*(.93+.13*fib),ten);
          brillo=.34;pot=30.;
        }else{ /* hueso: manchas, poros y sombra en hendiduras */
          ao=ve.x;
          float m=ruido(vp*.55)*.6+ruido(vp*1.7)*.4;
          c=mix(c*vec3(.86,.78,.66),c*1.07,smoothstep(.2,.8,m));
          c*=1.-(.09-.05*sel)*smoothstep(.66,.92,ruido(vp*5.5));
          c*=.95+.1*ruido(vp*13.);
          vec3 r=vec3(ruido(vp*4.),ruido(vp*4.+7.),ruido(vp*4.+13.))-.5;n=normalize(n+r*.22);
          c=mix(c*vec3(.50,.38,.26),c,smoothstep(.25,.95,ao));
        }
        vec3 L=normalize(mix(vec3(-.65,.65,.4),vec3(-.25,.35,.9),lampara));
        float d=max((dot(n,L)+.18)/1.18,0.),r2=max(dot(n,normalize(vec3(.8,-.1,.25))),0.);
        vec3 luz=vec3(.25,.24,.27)*(.6+.4*n.y)+vec3(1.,.96,.9)*d*.82+vec3(.45,.52,.7)*r2*.22;
        c*=luz*mix(.62,1.,ao);
        c+=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),pot)*brillo*ao;
        c+=(tipo>.5&&tipo<2.5?vec3(.55,.12,.1):vec3(.35,.4,.55))*pow(1.-abs(n.z),3.)*.22*ao;
        gl_FragColor=vec4(c,alfa);}`));
    gl.linkProgram(pr);gl.useProgram(pr);
    this.loc={};["p","n","e"].forEach(a=>this.loc[a]=gl.getAttribLocation(pr,a));
    ["rot","obj","piv","desp","centro","esc","mover","dist","color","alfa","plano","tipo","lampara","sel","kP","kA","kR1","kR2","kR3","kW","anc","gC","gT","gR","gOn","hb"].forEach(u=>this.loc[u]=gl.getUniformLocation(pr,u));
    this.partes=partes.map(p=>this.crear(p));
    this.R=[1,0,0,0,1,0,0,0,1];this.zoom=1;this.centro=[0,86,0];this.radio=92;this.ancho=34;this.mx=0;this.my=0;
    this.pose=null;this.glob=null;this.props=[];this.bulto=0;this.resalte=new Set();this.margen=1;this.subir=0;this.subirBase=0;this.lateral=0;this.lampara=true;this.alfaTenue=.2;
    this.estado={visibles:new Set(),sel:new Set(),transparente:false,apoyo:new Set()};
    this.alTocar=()=>{};this.alDibujar=()=>{};this.limpiarSuelto();this.modoMover=false;
    this.eventos();new ResizeObserver(()=>this.dibujar()).observe(canvas);
  }
  crear(p){
    const gl=this.gl,g=p.geo,datos=new Float32Array(g.pos.length*8);
    g.pos.forEach((q,i)=>datos.set([...q,...g.nor[i],...g.ext[i]],i*8));
    const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,datos,gl.STATIC_DRAW);
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.idx),gl.STATIC_DRAW);
    const min=[1e9,1e9,1e9],max=[-1e9,-1e9,-1e9];
    for(const q of g.pos)for(let k=0;k<3;k++){if(q[k]<min[k])min[k]=q[k];if(q[k]>max[k])max[k]=q[k]}
    return {...p,vb,ib,n:g.idx.length,min,max};
  }
  limites(ids){
    const l=this.partes.filter(p=>ids.has(p.id));if(!l.length)return null;
    const min=[0,1,2].map(k=>Math.min(...l.map(p=>p.min[k]))),max=[0,1,2].map(k=>Math.max(...l.map(p=>p.max[k])));
    return {centro:min.map((v,k)=>(v+max[k])/2),d:max.map((v,k)=>v-min[k])};
  }
  // vista completa
  encuadrar(ids,animado=false){
    const l=this.limites(ids);if(!l)return;
    this.ir(l.centro,(l.d[1]/2+3)*this.margen,Math.max(l.d[0],l.d[2])/2*1.1+3,animado);
  }
  // acercamiento animado a una pieza; después se gira alrededor de ella
  enfocar(ids){
    const l=this.limites(ids);if(!l)return;
    const r=Math.max(4.5,Math.hypot(...l.d)/2*1.15);
    this.ir(l.centro,r*this.margen,r*.9,true);
  }
  ir(centro,radio,ancho,animado,ms=850){
    cancelAnimationFrame(this.anim);
    const a={c:this.centro,r:this.radio,w:this.ancho,z:this.zoom,x:this.mx,y:this.my},t0=performance.now();
    const paso=t=>{const u=animado?Math.min(1,(t-t0)/ms):1,s=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,m=(x,y)=>x+(y-x)*s;
      this.centro=a.c.map((v,k)=>m(v,centro[k]));this.radio=m(a.r,radio);this.ancho=m(a.w,ancho);this.zoom=m(a.z,1);this.mx=m(a.x,this.lateral||0);this.my=m(a.y,this.subir);
      this.dibujar();if(u<1)this.anim=requestAnimationFrame(paso)};
    animado?this.anim=requestAnimationFrame(paso):paso(t0);
  }
  /* ----- Pieza desprendida del esqueleto ----- */
  limpiarSuelto(){cancelAnimationFrame(this.animP);this.suelto=new Set();this.obj=[1,0,0,0,1,0,0,0,1];this.piv=[0,0,0];this.desp=[0,0,0]}
  desprender(ids,{mx=0,my=0}={}){
    this.limpiarSuelto();const l=this.limites(ids);if(!l)return;
    this.suelto=new Set(ids);this.piv=l.centro;
    const R=this.R,tam=Math.hypot(...l.d),frente=Math.max(22,tam*.7),lado=Math.max(7,Math.min(l.d[0],30)*.55+tam*.22);
    const meta=[0,1,2].map(k=>R[6+k]*frente+R[k]*lado),radio=Math.max(4,tam/2*1.12)*this.margen;
    this.subir=my;this.lateral=mx;
    this.ir(l.centro.map((v,k)=>v+meta[k]),radio,radio*.8,true,1300);
    const t0=performance.now(),paso=t=>{const u=Math.min(1,(t-t0)/1100),s=1-Math.pow(1-u,3),giro=Math.sin(u*Math.PI)*.35;
      this.desp=meta.map(v=>v*s);this.obj=[Math.cos(giro),0,Math.sin(giro),0,1,0,-Math.sin(giro),0,Math.cos(giro)];
      if(u<1)this.animP=requestAnimationFrame(paso);else this.obj=[1,0,0,0,1,0,0,0,1];this.dibujar()};
    this.animP=requestAnimationFrame(paso);
  }
  regresar(al){ // la pieza vuelve a su lugar
    if(!this.suelto.size)return al&&al();
    cancelAnimationFrame(this.animP);const d=this.desp.slice(),o=this.obj.slice(),t0=performance.now();
    const orto=M=>{const u=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},a=u(M.slice(0,3));let b=M.slice(3,6);const q=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];b=u(b.map((x,i)=>x-a[i]*q));
      return [...a,...b,a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]};
    const paso=t=>{const u=Math.min(1,(t-t0)/700),s=u*u*(3-2*u);this.desp=d.map(v=>v*(1-s));this.obj=orto(o.map((v,i)=>v*(1-s)+(i%4?0:1)*s));
      if(u<1){this.dibujar();this.animP=requestAnimationFrame(paso)}else{this.limpiarSuelto();this.dibujar()}};
    this.animP=requestAnimationFrame(paso);this.subir=this.subirBase;this.lateral=0;al&&al();
  }
  girarPieza(ax,ay,az=0){ // giro respecto a la pantalla, en cualquier dirección
    const mul=(A,B)=>[0,1,2].flatMap(i=>[0,1,2].map(j=>A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j])),R=this.R,Rt=[R[0],R[3],R[6],R[1],R[4],R[7],R[2],R[5],R[8]];
    const guarda=this.R;this.R=[1,0,0,0,1,0,0,0,1];this.girar(ax,ay,az);const g=this.R;this.R=guarda;
    this.obj=mul(Rt,mul(g,mul(R,this.obj)));
  }
  moverPieza(dx,dy){
    const R=this.R,k=2/(this.camara().esc[1])/this.canvas.clientHeight;
    this.desp=this.desp.map((v,i)=>v+(R[i]*dx-R[3+i]*dy)*k);
  }
  // gira en cualquier dirección respecto a la pantalla (sin límites)
  girar(ax,ay,az=0){
    const rot=(i,j,a,M)=>{const c=Math.cos(a),s=Math.sin(a),N=M.slice();for(let k=0;k<3;k++){N[i*3+k]=c*M[i*3+k]-s*M[j*3+k];N[j*3+k]=s*M[i*3+k]+c*M[j*3+k]}return N};
    let M=this.R;M=rot(2,0,ay,M);M=rot(1,2,ax,M);if(az)M=rot(0,1,az,M);this.R=M;
  }
  orientar(x,y){this.R=[1,0,0,0,1,0,0,0,1];this.girar(0,y);this.girar(x,0)}
  camara(){
    const c=this.canvas,asp=(c.clientWidth/c.clientHeight)||1,alto=Math.max(this.radio,this.ancho/asp)/this.zoom;
    return {esc:[1/(alto*asp),1/alto],dist:Math.max(alto*5.5,40)};
  }
  proyectar(p,lig=false,nv=null){ // punto 3D -> píxeles (lig: el punto viaja con la pieza desprendida)
    const R=this.R;let nz=1;
    if(lig&&this.suelto.size){const O=this.obj,c=this.piv,d=this.desp,v=[p[0]-c[0],p[1]-c[1],p[2]-c[2]];
      p=[0,1,2].map(i=>O[i*3]*v[0]+O[i*3+1]*v[1]+O[i*3+2]*v[2]+c[i]+d[i]);
      if(nv)nv=[0,1,2].map(i=>O[i*3]*nv[0]+O[i*3+1]*nv[1]+O[i*3+2]*nv[2])}
    if(nv)nz=R[6]*nv[0]+R[7]*nv[1]+R[8]*nv[2];
    const dd=p.map((v,k)=>v-this.centro[k]),q=[0,1,2].map(i=>R[i*3]*dd[0]+R[i*3+1]*dd[1]+R[i*3+2]*dd[2]),{esc,dist}=this.camara(),w=1-q[2]/dist;
    return {x:(q[0]*esc[0]/w+this.mx+1)/2*this.canvas.clientWidth,y:(1-q[1]*esc[1]/w-this.my)/2*this.canvas.clientHeight,z:q[2],nz};
  }
  dibujar(seleccion=false){
    const gl=this.gl,c=this.canvas,dpr=Math.min(devicePixelRatio||1,2),w=Math.round(c.clientWidth*dpr),h=Math.round(c.clientHeight*dpr);
    if(!w||!h)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    const L=this.loc,R=this.R,{esc,dist}=this.camara();
    gl.uniformMatrix3fv(L.rot,false,new Float32Array([R[0],R[3],R[6],R[1],R[4],R[7],R[2],R[5],R[8]]));
    gl.uniform3fv(L.centro,this.centro);gl.uniform2fv(L.esc,esc);gl.uniform2f(L.mover,this.mx,this.my);gl.uniform1f(L.dist,dist);
    {const K={kP:new Float32Array(40),kA:new Float32Array(40),kR1:new Float32Array(40),kR2:new Float32Array(40),kR3:new Float32Array(40),kW:new Float32Array(40)};
     (this.pose||[]).slice(0,10).forEach((o,i)=>{K.kP.set([...o.P,o.ang],i*4);K.kA.set([...o.A,o.R[0][4]],i*4);
       [K.kR1,K.kR2,K.kR3].forEach((a,j)=>a.set(o.R[j]?o.R[j].slice(0,4):[0,0,0,0],i*4));K.kW.set([o.R[1]?o.R[1][4]:0,o.R[2]?o.R[2][4]:0,1,0],i*4)});
     Object.keys(K).forEach(k=>gl.uniform4fv(L[k],K[k]));this._KW=K.kW;
     const G=this.glob;if(G){const M=G.R;gl.uniformMatrix3fv(L.gR,false,new Float32Array([M[0],M[3],M[6],M[1],M[4],M[7],M[2],M[5],M[8]]));gl.uniform3fv(L.gC,G.C);gl.uniform3fv(L.gT,G.T)}}
    gl.uniform1f(L.plano,seleccion?1:0);gl.uniform1f(L.lampara,this.lampara?1:0);
    const e=this.estado,natural=e.natural,vis=this.partes.filter(p=>e.visibles.has(p.id));
    const pintar=(p,alfa)=>{
      gl.bindBuffer(gl.ARRAY_BUFFER,p.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,p.ib);
      [[L.p,3,0],[L.n,3,12],[L.e,2,24]].forEach(([a,n,o])=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,32,o)});
      let col=p.color;const s=e.sel.has(p.id);
      if(seleccion)col=[(p.id&255)/255,(p.id>>8)/255,0];else if(s&&!natural)col=p.tipo==="musculo"?[1,.46,.30]:[.52,.82,1];
      else if(e.apoyo.has(p.id))col=[col[0]*.78,col[1]*.78,col[2]*.78];
      if(!seleccion&&this.resalte.size&&p.tipo==="musculo")col=this.resalte.has(p.id)?[1,.82,.12]:[col[0]*.62+.10,col[1]*.62+.10,col[2]*.62+.10];
      colocarPieza(p);gl.uniform3fv(L.color,col);gl.uniform1f(L.alfa,alfa);gl.uniform1f(L.tipo,p.tipo==="musculo"?1:p.tipo==="fascia"?2:p.tipo==="prop"?3:0);gl.uniform1f(L.sel,s&&!natural?1:0);
      gl.drawElements(gl.TRIANGLES,p.n,gl.UNSIGNED_INT,0);
    };
    const I=[1,0,0,0,1,0,0,0,1],O=this.obj,T=new Float32Array([O[0],O[3],O[6],O[1],O[4],O[7],O[2],O[5],O[8]]);
    const casa=(l,p)=>l.some(n=>n===p.clave||(n[0]==='~'&&p.es&&p.es.startsWith(n.slice(1))));
    const modoOp=(o,p)=>{if(!o.m)return 1;const c=p._c||(p._c=new Map());let v=c.get(o.m);if(v===undefined){const m=o.m;v=m.full&&casa(m.full,p)?2:m.solo?(casa(m.solo,p)?1:0):(m.no&&casa(m.no,p)?0:1);c.set(o.m,v)}return v};
    const colocarPieza=p=>{const s=this.suelto.has(p.id);gl.uniformMatrix3fv(L.obj,false,s?T:new Float32Array(I));gl.uniform3fv(L.piv,s?this.piv:[0,0,0]);gl.uniform3fv(L.desp,s?this.desp:[0,0,0]);
      const o=(this.pose||[]).slice(0,10);{const w=new Float32Array(this._KW);o.forEach((x,i)=>{w[i*4+2]=p.sinOps?0:modoOp(x,p)});gl.uniform4fv(L.kW,w)}
      gl.uniform1f(L.gOn,this.glob&&!p.fijo&&!seleccion?1:0);gl.uniform4fv(L.anc,p.ancla?[...p.ancla,1]:[0,0,0,0]);gl.uniform1f(L.hb,!seleccion&&this.resalte.has(p.id)?this.bulto||0:0)};
    const tenue=p=>!seleccion&&e.transparente&&!e.sel.has(p.id);
    vis.filter(p=>!tenue(p)&&!(seleccion&&e.apoyo.has(p.id))).forEach(p=>pintar(p,1));
    if(!seleccion)(this.props||[]).forEach(p=>pintar(p,1));
    const t=vis.filter(tenue);
    if(t.length){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);t.forEach(p=>pintar(p,this.alfaTenue));gl.depthMask(true)}
    if(!seleccion)this.alDibujar();
  }
  tocar(x,y){
    this.dibujar(true);
    const gl=this.gl,c=this.canvas,b=c.getBoundingClientRect(),px=new Uint8Array(4);
    gl.readPixels((x-b.left)/b.width*c.width,c.height-(y-b.top)/b.height*c.height,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
    this.dibujar();return px[3]?px[0]+px[1]*256:0;
  }
  eventos(){
    const c=this.canvas,dedos=new Map();let mov=0,previo=null;
    const dos=()=>{const [p,q]=[...dedos.values()];return {d:Math.hypot(p[0]-q[0],p[1]-q[1]),a:Math.atan2(q[1]-p[1],q[0]-p[0]),x:(p[0]+q[0])/2,y:(p[1]+q[1])/2}};
    const mover=(dx,dy)=>{this.mx+=dx*2/c.clientWidth;this.my-=dy*2/c.clientHeight};
    c.addEventListener("pointerdown",e=>{c.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===1)mov=0;previo=null;cancelAnimationFrame(this.anim)});
    c.addEventListener("pointermove",e=>{
      const a=dedos.get(e.pointerId);if(!a)return;
      const dx=e.clientX-a[0],dy=e.clientY-a[1];dedos.set(e.pointerId,[e.clientX,e.clientY]);mov+=Math.abs(dx)+Math.abs(dy);
      const libre=this.suelto.size>0;
      if(dedos.size===2){const n=dos();if(previo){this.acercar(n.d/previo.d);let g=n.a-previo.a;if(Math.abs(g)<1)libre?this.girarPieza(0,0,-g):this.girar(0,0,-g);libre?this.moverPieza(n.x-previo.x,n.y-previo.y):mover(n.x-previo.x,n.y-previo.y)}previo=n;mov+=20}
      else if(e.shiftKey||e.buttons===2||(libre&&this.modoMover))libre?this.moverPieza(dx,dy):mover(dx,dy);
      else libre?this.girarPieza(dy*.01,dx*.01):this.girar(dy*.01,dx*.01);
      this.dibujar();
    });
    const fin=e=>{previo=null;if(dedos.delete(e.pointerId)&&e.type==="pointerup"&&mov<8&&!dedos.size)this.alTocar(this.tocar(e.clientX,e.clientY))};
    c.addEventListener("pointerup",fin);c.addEventListener("pointercancel",fin);
    c.addEventListener("wheel",e=>{e.preventDefault();this.acercar(e.deltaY<0?1.12:.89)},{passive:false});
    c.addEventListener("contextmenu",e=>e.preventDefault());
  }
  acercar(f){const z=Math.max(.4,Math.min(10,this.zoom*f)),k=z/this.zoom;this.zoom=z;this.mx*=k;this.my=this.subir+(this.my-this.subir)*k;this.dibujar()}
}
