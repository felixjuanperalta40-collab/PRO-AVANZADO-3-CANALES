const $=id=>document.getElementById(id);
const video=$("video");let hls=null,current=null,sourceIndex=0,filter="Todos",query="";
let userChannels=JSON.parse(localStorage.getItem("tvProChannels")||"[]");
let favorites=JSON.parse(localStorage.getItem("tvProFavs")||"[]");
const examples=[
{name:"Ecuavisa",category:"Nacionales",sources:[]},
{name:"Gamavisión",category:"Nacionales",sources:[]},
{name:"Teleamazonas",category:"Nacionales",sources:[]},
{name:"TC Televisión",category:"Nacionales",sources:[]},
{name:"Ecuador TV",category:"Nacionales",sources:[]},
{name:"Canal de noticias",category:"Noticias",sources:[]},
{name:"Deportes en vivo",category:"Deportes",sources:[]},
{name:"Entretenimiento",category:"Entretenimiento",sources:[]}
].map((c,i)=>({...c,id:"sample-"+i,demo:true}));
function all(){return [...examples,...userChannels]}
function save(){localStorage.setItem("tvProChannels",JSON.stringify(userChannels))}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2800)}
function render(){
 let rows=all().filter(c=>(filter==="Todos"||(filter==="Favoritos"?favorites.includes(c.id):c.category===filter))&&c.name.toLowerCase().includes(query));
 $("total").textContent=all().length+" canales";$("shown").textContent=rows.length+" canales";
 $("channelList").innerHTML=rows.map(c=>`<article class="channel"><div class="channel-top"><div class="logo">${esc(c.name.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase())}</div><span class="tag">${esc(c.category)}</span></div><h3>${esc(c.name)}</h3><p>${c.sources.length} fuente(s) · HLS/MP4</p><div class="channel-actions"><button class="watch" data-watch="${esc(c.id)}">▶ Ver</button><button data-fav="${esc(c.id)}">${favorites.includes(c.id)?"♥":"♡"}</button>${!c.demo?`<button data-del="${esc(c.id)}">✕</button>`:""}</div></article>`).join("");
 $("empty").hidden=rows.length>0;
}
function destroyPlayer(){if(hls){hls.destroy();hls=null}video.pause();video.removeAttribute("src");video.load()}
function playSource(c,index,auto=false){
 if(!c.sources.length){current=c;$("playingTitle").textContent=c.name;$("playingStatus").textContent="No hay fuentes configuradas para este canal.";$("sourceLine").textContent="Agrega una URL M3U8/MP4 autorizada para habilitar la transmisión.";toast("Este canal es una ficha de ejemplo; todavía no tiene señal.");return}
 if(index>=c.sources.length){$("playingStatus").textContent="No quedan fuentes configuradas que se puedan probar.";toast("Se probaron todas las fuentes guardadas.");return}
 current=c;sourceIndex=index;destroyPlayer();$("placeholder").hidden=true;
 $("playingTitle").textContent=c.name;$("playingStatus").textContent="Conectando · fuente "+(index+1)+" de "+c.sources.length;
 $("sourceLine").textContent="Fuente "+(index+1)+" / "+c.sources.length+" · intentando reproducir…";
 const url=c.sources[index];
 const failed=()=>{if(current===c&&sourceIndex===index){$("playingStatus").textContent="Fuente no disponible. Probando la siguiente…";setTimeout(()=>playSource(c,index+1,true),500)}};
 video.onerror=failed;
 if(video.canPlayType("application/vnd.apple.mpegurl")){video.src=url;video.play().catch(()=>{});}
 else if(window.Hls&&Hls.isSupported()){
   hls=new Hls();hls.loadSource(url);hls.attachMedia(video);
   hls.on(Hls.Events.MANIFEST_PARSED,()=>{video.play().catch(()=>{});$("playingStatus").textContent="Transmisión iniciada · fuente "+(index+1)});
   hls.on(Hls.Events.ERROR,(_,d)=>{if(d.fatal)failed()});
 }else if(/\.mp4(\?|$)/i.test(url)){video.src=url;video.play().catch(()=>{})}
 else{$("playingStatus").textContent="Este navegador no admite esta fuente.";failed()}
}
$("channelList").addEventListener("click",e=>{
 const w=e.target.closest("[data-watch]"),f=e.target.closest("[data-fav]"),d=e.target.closest("[data-del]");
 if(w){const c=all().find(x=>x.id===w.dataset.watch);playSource(c,0)}
 if(f){const id=f.dataset.fav;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];localStorage.setItem("tvProFavs",JSON.stringify(favorites));render()}
 if(d){userChannels=userChannels.filter(x=>x.id!==d.dataset.del);save();render();toast("Canal eliminado")}
});
$("retry").onclick=()=>{if(current)playSource(current,sourceIndex+1);else toast("Primero selecciona un canal.")};
$("fullscreen").onclick=()=>{const el=$(".screen");if(el.requestFullscreen)el.requestFullscreen()};
$("search").oninput=e=>{query=e.target.value.trim().toLowerCase();render();$("scanStatus").textContent=`Coincidencias encontradas en el catálogo: ${$("shown").textContent}.`};
$("scan").onclick=()=>{render();$("scanStatus").textContent="Búsqueda local terminada. Se muestran los canales del catálogo; se probarán fuentes al reproducir.";toast("Catálogo revisado. Selecciona un canal.")};
$("filters").onclick=e=>{const b=e.target.closest("[data-filter]");if(!b)return;filter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()};
$("showAdd").onclick=()=>{$("addPanel").hidden=!$("addPanel").hidden;$("addPanel").scrollIntoView({behavior:"smooth",block:"center"})};
$("addForm").onsubmit=e=>{e.preventDefault();const name=$("newName").value.trim(),category=$("newCategory").value,urls=$("newUrls").value.split(/\r?\n/).map(x=>x.trim()).filter(x=>/^https?:\/\//i.test(x));if(!urls.length){toast("Agrega al menos una URL HTTP/HTTPS válida.");return}userChannels.push({id:"user-"+Date.now(),name,category,sources:urls,demo:false});save();e.target.reset();$("addPanel").hidden=true;render();toast("Canal guardado con "+urls.length+" fuente(s).")};
function parseM3U(text){
 const lines=text.replace(/^\uFEFF/,"").split(/\r?\n");let pending=null,byName=new Map();
 for(const line0 of lines){const line=line0.trim();if(!line)continue;
  if(line.startsWith("#EXTINF")){const name=(line.split(",").pop()||"Canal").trim();const group=(line.match(/group-title="([^"]+)"/i)||[])[1]||"Internacionales";pending={name,category:/ecuador|nacional/i.test(group)?"Nacionales":/news|noticia/i.test(group)?"Noticias":/sport|deport/i.test(group)?"Deportes":"Internacionales"}}
  else if(/^https?:\/\//i.test(line)){const p=pending||{name:new URL(line).hostname,category:"Internacionales"};const key=p.name.toLowerCase();if(!byName.has(key))byName.set(key,{id:"m3u-"+Date.now()+"-"+byName.size,name:p.name,category:p.category,sources:[],demo:false});byName.get(key).sources.push(line);pending=null}
 }
 return [...byName.values()]
}
$("m3u").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const imported=parseM3U(await f.text());if(!imported.length){toast("No se encontraron entradas M3U válidas.");return}userChannels.push(...imported);save();render();toast(imported.length+" canales importados")}catch{toast("No se pudo leer el archivo")}e.target.value=""};
render();