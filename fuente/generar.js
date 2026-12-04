// Solo si modificas la forma del modelo: ejecuta  node fuente/generar.js  desde la carpeta del proyecto
const fs=require("fs"),path=require("path"),raiz=path.join(__dirname,"..");
const src=["js/datos.js","js/componentes.js","fuente/escultor.js","fuente/modelo.js"].map(f=>fs.readFileSync(path.join(raiz,f),"utf8")).join("\n");
eval(src+";globalThis.M=cuerpo()");
const vistos=new Map(),b64=a=>Buffer.from(a.buffer).toString("base64");
const partes=M.partes.map((p,i)=>{
  const {geo,marcas,...meta}=p;meta.marcas=marcas.map(([n,q])=>[n,q.map(v=>+v.toFixed(2))]);
  if(geo.de&&vistos.has(geo.de))return {...meta,espejo:vistos.get(geo.de)};
  vistos.set(geo,i);
  return {...meta,v:b64(Int16Array.from(geo.pos.flat(),x=>Math.round(x*150))),n:b64(Int8Array.from(geo.nor.flat(),x=>Math.round(x*127))),
    e:b64(Uint8Array.from(geo.ext.flat(),x=>Math.round(Math.min(x,12.7)*20))),i:b64(Uint32Array.from(geo.idx))};
});
const modelos=M.MODELOS.map(m=>`{id:${JSON.stringify(m.id)},titulo:${JSON.stringify(m.titulo)},sub:${JSON.stringify(m.sub)},capas:${m.capas},f:${m.f}}`);
fs.writeFileSync(path.join(raiz,"js/malla.js"),`// Archivo generado automáticamente (geometría 3D). No editar a mano.\nconst MALLA={partes:${JSON.stringify(partes)},modelos:[${modelos}]};\n`);
console.log("js/malla.js listo",partes.length,M.partes.reduce((a,p)=>a+p.geo.idx.length/3,0));
