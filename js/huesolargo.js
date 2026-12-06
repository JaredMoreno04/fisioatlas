/* ===== HUESO LARGO interactivo (antes estaba en el dashboard) ===== */
const PUNTOS_HUESO=[[150,55],[150,125],[118,260],[150,22],[178,62],[181,210],[183,330],[150,285],[175,235]];
function montarHuesoLargo(el){
  el.innerHTML=`<div class="dos"><div class="escena"><svg viewBox="0 0 300 520" role="img" aria-label="Hueso largo en corte"><image href="img/hueso-largo.svg" width="300" height="520"/>
    ${PUNTOS_HUESO.map(([x,y],i)=>`<g class="punto pin" data-i="${i}" tabindex="0"><circle cx="${x}" cy="${y}" r="12"/><text x="${x}" y="${y+4}">${i+1}</text></g>`).join("")}</svg></div>
    <div class="lista">${PARTES_HUESO.map(([n,d],i)=>`<button data-i="${i}"><b>${i+1}. ${n}</b><small>${d}</small></button>`).join("")}</div></div>`;
  const marcar=i=>el.querySelectorAll("[data-i]").forEach(e=>e.classList.toggle("on",+e.dataset.i===i));
  el.querySelectorAll("[data-i]").forEach(e=>e.onclick=()=>marcar(+e.dataset.i));marcar(0);
}
