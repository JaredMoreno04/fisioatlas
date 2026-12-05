/* ===== ESCULTOR 3D =====
   Cada hueso se "esculpe" fundiendo formas y tallando huecos (campos de distancia)
   y luego se convierte en una malla suave. */
const Escultor = (() => {
  const H=Math.hypot, cl=(v,a,b)=>v<a?a:v>b?b:v;
  function caja(f,min,max){f.min=min;f.max=max;return f}
  // cono redondeado entre dos puntos
  function seg(a,b,ra,rb=ra){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=dx*dx+dy*dy+dz*dz||1e-6,r=Math.max(ra,rb);
    return caja((x,y,z)=>{const t=cl(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/l,0,1);
      return H(x-a[0]-dx*t,y-a[1]-dy*t,z-a[2]-dz*t)-(ra+(rb-ra)*t)},
      [0,1,2].map(i=>Math.min(a[i],b[i])-r),[0,1,2].map(i=>Math.max(a[i],b[i])+r));
  }
  // cadena de segmentos por varios puntos (curva suave)
  function curva(pts,radios,n=4){
    const P=[],R=[],s=pts.length-1;
    for(let i=0;i<s;i++)for(let k=0;k<n;k++){const u=k/n,p0=pts[Math.max(i-1,0)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(i+2,s)];
      P.push([0,1,2].map(j=>.5*(2*p1[j]+(p2[j]-p0[j])*u+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*u*u+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*u*u*u)));
      R.push(radios[i]+(radios[i+1]-radios[i])*u)}
    P.push(pts[s]);R.push(radios[s]);
    const fs=P.slice(1).map((p,i)=>seg(P[i],p,R[i],R[i+1]));
    return caja((x,y,z)=>{let d=1e9;for(const f of fs){const v=f(x,y,z);if(v<d)d=v}return d},
      [0,1,2].map(i=>Math.min(...fs.map(f=>f.min[i]))),[0,1,2].map(i=>Math.max(...fs.map(f=>f.max[i]))));
  }
  function elip(c,r){
    return caja((x,y,z)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=H(a,b,d),k1=H(a/r[0],b/r[1],d/r[2]);
      return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1},c.map((v,i)=>v-r[i]),c.map((v,i)=>v+r[i]));
  }
  // triángulo con grosor (huesos planos)
  function tri(a,b,c,g){
    const s=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
    const cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
    const ab=s(b,a),bc=s(c,b),ca=s(a,c),n=cr(ab,s(c,a)),nn=dot(n,n)||1e-9;
    const e=[cr(ab,n),cr(bc,n),cr(ca,n)];
    const arista=(p,v)=>{const t=cl(dot(v,p)/dot(v,v),0,1),q=[p[0]-v[0]*t,p[1]-v[1]*t,p[2]-v[2]*t];return dot(q,q)};
    return caja((x,y,z)=>{const p=[x,y,z],pa=s(p,a),pb=s(p,b),pc=s(p,c);
      const dentro=Math.sign(dot(e[0],pa))+Math.sign(dot(e[1],pb))+Math.sign(dot(e[2],pc));
      const d2=Math.abs(dentro)<2?Math.min(arista(pa,ab),arista(pb,bc),arista(pc,ca)):dot(n,pa)**2/nn;
      return Math.sqrt(d2)-g},[0,1,2].map(i=>Math.min(a[i],b[i],c[i])-g),[0,1,2].map(i=>Math.max(a[i],b[i],c[i])+g));
  }
  const lamina=(pts,g)=>pts.slice(2).map((p,i)=>tri(pts[0],pts[i+1],p,g));

  /* Convierte la escultura en malla ("surface nets").
     suma: formas que se funden; resta: huecos; k: suavidad de las uniones; h: detalle */
  function mallar(suma,{resta=[],k=.5,h=.28,corta=null,fino=false}={}){
    if(!fino)h*=1.32; // nivel de detalle (menor = más detalle y archivo más pesado)
    const min=[0,1,2].map(i=>Math.min(...suma.map(f=>f.min[i]))-h*3);
    const max=[0,1,2].map(i=>Math.max(...suma.map(f=>f.max[i]))+h*3);
    const N=min.map((v,i)=>Math.ceil((max[i]-v)/h)+1),[nx,ny,nz]=N,V=new Float32Array(nx*ny*nz).fill(4);
    const rango=(f,m)=>[0,1,2].map(i=>[Math.max(0,Math.floor((f.min[i]-m-min[i])/h)),Math.min(N[i]-1,Math.ceil((f.max[i]+m-min[i])/h))]);
    const aplicar=(f,op,m)=>{const [X,Y,Z]=rango(f,m);
      for(let c=Z[0];c<=Z[1];c++)for(let b=Y[0];b<=Y[1];b++)for(let a=X[0];a<=X[1];a++){
        const i=a+nx*(b+ny*c);V[i]=op(V[i],f(min[0]+a*h,min[1]+b*h,min[2]+c*h))}};
    const fundir=(a,b)=>{const t=Math.max(k-Math.abs(a-b),0)/(k||1);return Math.min(a,b)-t*t*k*.25};
    suma.forEach(f=>aplicar(f,fundir,k+h*3));
    resta.forEach(f=>aplicar(f,(a,b)=>Math.max(a,-b),h*3));
    if(corta){let i=0;for(let c=0;c<nz;c++)for(let b=0;b<ny;b++)for(let a=0;a<nx;a++,i++)if(V[i]<h*2)V[i]=Math.max(V[i],corta(min[0]+a*h,min[1]+b*h,min[2]+c*h))}
    const pos=[],idx=[],id=new Int32Array(nx*ny*nz).fill(-1),esq=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
    const ar=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],v=new Array(8);
    for(let c=0;c<nz-1;c++)for(let b=0;b<ny-1;b++)for(let a=0;a<nx-1;a++){
      let m=0;for(let q=0;q<8;q++){const e=esq[q];v[q]=V[a+e[0]+nx*(b+e[1]+ny*(c+e[2]))];if(v[q]<0)m|=1<<q}
      if(m===0||m===255)continue;
      let sx=0,sy=0,sz=0,n=0;
      for(const [p,q] of ar)if((v[p]<0)!==(v[q]<0)){const t=v[p]/(v[p]-v[q]),A=esq[p],B=esq[q];sx+=A[0]+(B[0]-A[0])*t;sy+=A[1]+(B[1]-A[1])*t;sz+=A[2]+(B[2]-A[2])*t;n++}
      id[a+nx*(b+ny*c)]=pos.length;pos.push([min[0]+(a+sx/n)*h,min[1]+(b+sy/n)*h,min[2]+(c+sz/n)*h]);
    }
    const paso=[1,nx,nx*ny];
    for(let c=1;c<nz-1;c++)for(let b=1;b<ny-1;b++)for(let a=1;a<nx-1;a++){
      const i=a+nx*(b+ny*c);
      for(let e=0;e<3;e++){
        if((V[i]<0)===(V[i+paso[e]]<0))continue;
        const u=paso[(e+1)%3],w=paso[(e+2)%3],q=[id[i],id[i-u],id[i-u-w],id[i-w]];
        if(q.some(x=>x<0))continue;
        if(V[i]<0)idx.push(q[0],q[1],q[2],q[0],q[2],q[3]);else idx.push(q[0],q[2],q[1],q[0],q[3],q[2]);
      }
    }
    if(!pos.length)throw new Error("pieza vacía");
    // normales y sombra en las hendiduras (oclusión ambiental)
    const val=(p)=>{const f=p.map((x,i)=>cl((x-min[i])/h,0,N[i]-1.001)),g=f.map(Math.floor),t=f.map((x,i)=>x-g[i]);let s=0;
      for(const e of esq)s+=V[g[0]+e[0]+nx*(g[1]+e[1]+ny*(g[2]+e[2]))]*(e[0]?t[0]:1-t[0])*(e[1]?t[1]:1-t[1])*(e[2]?t[2]:1-t[2]);return s};
    const nor=[],ext=[];
    pos.forEach(p=>{const g=[0,1,2].map(i=>{const a=p.slice(),b=p.slice();a[i]+=h*.7;b[i]-=h*.7;return val(a)-val(b)}),l=H(...g)||1,n=g.map(x=>x/l);
      nor.push(n);let ao=0;for(const d of [h*1.6,h*3]){ao+=cl(val([p[0]+n[0]*d,p[1]+n[1]*d,p[2]+n[2]*d])/d,0,1)}
      ext.push([.35+.65*ao/2,0])});
    return {pos,idx,nor,ext};
  }
  const espejo=m=>({de:m,pos:m.pos.map(p=>[-p[0],p[1],p[2]]),nor:m.nor.map(p=>[-p[0],p[1],p[2]]),ext:m.ext,idx:m.idx});
  return {seg,curva,elip,tri,lamina,mallar,espejo};
})();
