/* Carga la geometría 3D de malla.js y la prepara para el visor */
let _cuerpo=null;
function cuerpo(){
  if(_cuerpo)return _cuerpo;
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
  const trios=(a,d)=>{const r=new Array(a.length/3);for(let i=0;i<r.length;i++)r[i]=[a[3*i]/d,a[3*i+1]/d,a[3*i+2]/d];return r};
  const partes=[];
  MALLA.partes.forEach(({v,n,e,i,espejo,...meta})=>{
    let geo;
    if(espejo!==undefined){const g=partes[espejo].geo,r=q=>[-q[0],q[1],q[2]];geo={pos:g.pos.map(r),nor:g.nor.map(r),ext:g.ext,idx:g.idx}}
    else{const x=new Uint8Array(bytes(e)),ext=new Array(x.length/2);for(let k=0;k<ext.length;k++)ext[k]=[x[2*k]/20,x[2*k+1]/20];
      geo={pos:trios(new Int16Array(bytes(v)),150),nor:trios(new Int8Array(bytes(n)),127),ext,idx:new Uint32Array(bytes(i))}}
    partes.push({...meta,geo});
  });
  return _cuerpo={partes,MODELOS:MALLA.modelos};
}
