/* ===== MOTOR 3D con WebGL puro (no necesita librerías) ===== */
class Visor3D {
  constructor(canvas, partes){
    this.canvas=canvas;
    const gl=this.gl=canvas.getContext("webgl",{antialias:true,alpha:true,preserveDrawingBuffer:true});
    if(!gl) throw new Error("Este navegador no soporta WebGL");
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
      if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
    const pr=this.pr=gl.createProgram();
    gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec3 p,n;uniform mat4 mvp;uniform mat3 rot;varying vec3 vn,vo,vp;
      void main(){vn=rot*n;vo=n;vp=p;gl_Position=mvp*vec4(p,1.);}`));
    gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 vn,vo,vp;uniform vec3 color;uniform float alfa,plano,fibra,lampara;
      void main(){if(plano>.5){gl_FragColor=vec4(color,1.);return;}
      vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;
      vec3 L=normalize(mix(normalize(vo*0.+vec3(-.6,.7,.4)),vec3(.15,.25,1.),lampara));
      float d=max(dot(n,L),0.);float borde=pow(1.-abs(n.z),2.);
      vec3 c=color*(.30+.72*d);
      c*=1.+fibra*.13*sin(vp.x*9.+vp.z*9.+sin(vp.y*.3)*2.);
      c*=.95+.05*sin(vp.x*3.1)*sin(vp.y*2.7)*sin(vp.z*3.7);
      c+=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),18.)*.16;
      c-=borde*.12;gl_FragColor=vec4(c,alfa);}`));
    gl.linkProgram(pr);gl.useProgram(pr);
    this.loc={p:gl.getAttribLocation(pr,"p"),n:gl.getAttribLocation(pr,"n")};
    ["mvp","rot","color","alfa","plano","fibra","lampara"].forEach(u=>this.loc[u]=gl.getUniformLocation(pr,u));
    this.partes=partes.map(p=>this.crear(p));
    this.rx=0;this.ry=0;this.zoom=1;this.centro=[0,85,0];this.radio=90;
    this.estado={visibles:new Set(),sel:new Set(),transparente:false};
    this.lampara=true;this.margen=1;this.subir=0;this.alTocar=()=>{};
    this.eventos();
    new ResizeObserver(()=>this.dibujar()).observe(canvas);
  }
  crear(p){
    const gl=this.gl,{pos,idx}=p.geo,nor=pos.map(()=>[0,0,0]);
    for(let i=0;i<idx.length;i+=3){
      const [a,b,c]=[pos[idx[i]],pos[idx[i+1]],pos[idx[i+2]]];
      const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      for(let k=0;k<3;k++){const t=nor[idx[i+k]];t[0]+=n[0];t[1]+=n[1];t[2]+=n[2]}
    }
    // orientar las normales hacia afuera
    let vol=0;
    for(let i=0;i<idx.length;i+=3){const [a,b,c]=[pos[idx[i]],pos[idx[i+1]],pos[idx[i+2]]];
      vol+=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])}
    const s=vol<0?-1:1;
    const datos=[];pos.forEach((q,i)=>{const n=nor[i],l=(Math.hypot(...n)||1)*s;datos.push(...q,n[0]/l,n[1]/l,n[2]/l)});
    // las mallas reflejadas necesitan invertir el orden de los triángulos
    const orden=idx.slice();if(s<0)for(let i=0;i<orden.length;i+=3)[orden[i+1],orden[i+2]]=[orden[i+2],orden[i+1]];
    const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(datos),gl.STATIC_DRAW);
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(orden),gl.STATIC_DRAW);
    return {...p,vb,ib,n:orden.length};
  }
  encuadrar(ids){
    const min=[1e9,1e9,1e9],max=[-1e9,-1e9,-1e9];
    this.partes.filter(p=>ids.has(p.id)).forEach(p=>p.geo.pos.forEach(q=>q.forEach((v,k)=>{min[k]=Math.min(min[k],v);max[k]=Math.max(max[k],v)})));
    if(min[0]>max[0])return;
    this.centro=min.map((v,k)=>(v+max[k])/2);
    this.ancho=Math.max(max[0]-min[0],max[2]-min[2])/2+3;
    this.radio=((max[1]-min[1])/2+3)*this.margen;this.ancho*=1.15;this.zoom=1;this.px=0;this.py=this.subir;this.dibujar();
  }
  matrices(){
    const c=this.canvas,asp=c.width/c.height||1;
    const cy=Math.cos(this.ry),sy=Math.sin(this.ry),cx=Math.cos(this.rx),sx=Math.sin(this.rx);
    const r=[[cy,0,sy],[sx*sy,cx,-sx*cy],[-cx*sy,sx,cx*cy]];
    const alto=Math.max(this.radio,(this.ancho||30)/asp)/this.zoom;
    const e=[1/(alto*asp),1/alto,-1/600];
    const t=r.map(f=>-(f[0]*this.centro[0]+f[1]*this.centro[1]+f[2]*this.centro[2]));
    const d=[this.px||0,this.py||0,0];
    const m=[];for(let col=0;col<3;col++)m.push(r[0][col]*e[0],r[1][col]*e[1],r[2][col]*e[2],0);
    m.push(t[0]*e[0]+d[0],t[1]*e[1]+d[1],t[2]*e[2],1);
    return {m:new Float32Array(m),r:new Float32Array([r[0][0],r[1][0],r[2][0],r[0][1],r[1][1],r[2][1],r[0][2],r[1][2],r[2][2]])};
  }
  dibujar(seleccion=false){
    const gl=this.gl,c=this.canvas,dpr=Math.min(devicePixelRatio||1,2);
    const w=Math.round(c.clientWidth*dpr),h=Math.round(c.clientHeight*dpr);
    if(!w||!h)return;
    if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
    const {m,r}=this.matrices(),L=this.loc;
    gl.uniformMatrix4fv(L.mvp,false,m);gl.uniformMatrix3fv(L.rot,false,r);
    gl.uniform1f(L.plano,seleccion?1:0);gl.uniform1f(L.lampara,this.lampara?1:0);
    const e=this.estado,vis=this.partes.filter(p=>e.visibles.has(p.id));
    const pintar=(p,alfa)=>{
      gl.bindBuffer(gl.ARRAY_BUFFER,p.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,p.ib);
      gl.enableVertexAttribArray(L.p);gl.vertexAttribPointer(L.p,3,gl.FLOAT,false,24,0);
      gl.enableVertexAttribArray(L.n);gl.vertexAttribPointer(L.n,3,gl.FLOAT,false,24,12);
      let col=p.color;
      if(seleccion)col=[(p.id&255)/255,(p.id>>8)/255,0];
      else if(e.sel.has(p.id))col=p.tipo==="musculo"?[1,.62,.25]:[1,.82,.40];
      gl.uniform3fv(L.color,col);gl.uniform1f(L.alfa,alfa);gl.uniform1f(L.fibra,p.tipo==="musculo"?1:0);
      gl.drawElements(gl.TRIANGLES,p.n,gl.UNSIGNED_SHORT,0);
    };
    const tenue=p=>!seleccion&&e.transparente&&!e.sel.has(p.id);
    vis.filter(p=>!tenue(p)).forEach(p=>pintar(p,1));
    const t=vis.filter(tenue);
    if(t.length){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);t.forEach(p=>pintar(p,.22));gl.depthMask(true)}
  }
  tocar(x,y){ // selección por color: cada pieza se pinta con su número
    this.dibujar(true);
    const gl=this.gl,c=this.canvas,b=c.getBoundingClientRect(),px=new Uint8Array(4);
    gl.readPixels((x-b.left)/b.width*c.width,c.height-(y-b.top)/b.height*c.height,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
    this.dibujar();
    return px[3]?px[0]+px[1]*256:0;
  }
  eventos(){
    const c=this.canvas,dedos=new Map();let mov=0,dist=0;
    c.addEventListener("pointerdown",e=>{c.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===1)mov=0;dist=0});
    c.addEventListener("pointermove",e=>{
      const a=dedos.get(e.pointerId);if(!a)return;
      const dx=e.clientX-a[0],dy=e.clientY-a[1];dedos.set(e.pointerId,[e.clientX,e.clientY]);mov+=Math.abs(dx)+Math.abs(dy);
      if(dedos.size===2){const [p,q]=[...dedos.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(dist)this.acercar(d/dist);dist=d;mov+=20}
      else if(e.shiftKey||e.buttons===2){this.px=(this.px||0)+dx*2/c.clientWidth;this.py=(this.py||0)-dy*2/c.clientHeight}
      else{this.ry+=dx*.01;this.rx=Math.max(-1.5,Math.min(1.5,this.rx+dy*.01))}
      this.dibujar();
    });
    const fin=e=>{if(dedos.delete(e.pointerId)&&e.type==="pointerup"&&mov<8&&!dedos.size)this.alTocar(this.tocar(e.clientX,e.clientY))};
    c.addEventListener("pointerup",fin);c.addEventListener("pointercancel",fin);
    c.addEventListener("wheel",e=>{e.preventDefault();this.acercar(e.deltaY<0?1.1:.9)},{passive:false});
    c.addEventListener("contextmenu",e=>e.preventDefault());
  }
  acercar(f){this.zoom=Math.max(.5,Math.min(8,this.zoom*f));this.dibujar()}
}
