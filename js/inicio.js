// Pantalla de bienvenida
const splash=document.getElementById("splash"), boton=document.getElementById("continuar");
const visto=()=>{try{return sessionStorage.getItem("visto")}catch(e){return null}};
if(visto()) splash.remove();
else setTimeout(()=>{document.getElementById("cargando").remove();boton.classList.remove("d-none")},1500);
boton.addEventListener("click",()=>{try{sessionStorage.setItem("visto","1")}catch(e){}splash.classList.add("fuera");setTimeout(()=>splash.remove(),600)});

// Esqueleto girando en la portada
setTimeout(()=>{try{
  const v=new Visor3D(document.getElementById("mini"),cuerpo().partes);
  const ids=new Set(cuerpo().partes.filter(p=>p.tipo!=="musculo"&&p.tipo!=="adorno"&&p.tipo!=="fascia").map(p=>p.id));
  v.estado.visibles=ids;v.encuadrar(ids);
  const girar=()=>{v.girar(0,.006);v.dibujar();requestAnimationFrame(girar)};girar();
}catch(e){document.querySelector(".vitrina").textContent=e.message}},80);
