import {doc,collection,query,where,limit,getDocsFromServer,getDocFromServer,runTransaction,Bytes,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js'
import {validar,comprimir,leer,insertar} from './codec.js'
export async function abrir(root,auth,db,analista=true,nombre=""){
 root.textContent="Consultando la última versión en Firestore…"
 const uid=auth.currentUser?.uid
 const vivo=()=>root.isConnected&&uid&&auth.currentUser?.uid===uid
 const head=doc(db,'digitalStats','actual')
 const version=id=>doc(db,'digitalHistorial',id)
 let id=(await getDocFromServer(head)).data()?.id??null
 if(!vivo())return
 root.classList.remove("rd-carga")
 root.removeAttribute("role")
 if(!id&&analista){root.textContent='El administrador aún debe cargar el primer respaldo.';return}
 root.innerHTML=`<style>
 .rd-digital{display:flex;flex-direction:column;gap:10px;background:#f1f5fa;color:#172951;min-width:0}
 .rd-digital:fullscreen,.rd-digital.amplio{width:100%;height:100dvh;padding:8px;overflow:auto}
 .rd-digital.amplio{position:fixed;inset:0;z-index:2147483646}
 .rd-digital:fullscreen iframe,.rd-digital.amplio iframe{flex:1;min-height:210px}
 .rd-digital iframe{width:100%;height:calc(100dvh - 205px);min-height:490px;border:0;border-radius:15px;background:white}
 .rd-digital .rd-bar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:14px 18px;border:1px solid #dfe7ef;border-radius:16px;background:white}
 .rd-bar>div{flex:1 1 310px}.rd-bar b{font-size:18px;font-weight:800}.rd-bar p{font-size:13px;line-height:1.45;color:#485f78}
 .rd-bar p[role=status]{color:#047687;font-weight:600}
 .rd-bar button{font-size:14px;padding:10px 14px;border:1px solid #cedbe8;border-radius:10px;background:white;color:#17386c;font-weight:700}
 .rd-bar button.rd-save{background:#193876;color:white;border-color:#193876}
 .rd-bar button:disabled{opacity:.55}.rd-bar input{max-width:100%}
 @media(max-width:600px){.rd-bar button{font-size:12px;padding:9px;flex:auto}.rd-digital .rd-bar{padding:10px}}
 </style><div class="rd-digital"><div class="rd-bar"><div><b>Plataformas digitales</b><p class="rd-autor"></p><p role="status"></p></div><input aria-label="Respaldo inicial JSON" type="file" accept=".json" hidden><button type="button" class="rd-full">⛶ Pantalla completa</button><button type="button" class="rd-save" hidden>Guardar en RED Stats</button></div><div class="rd-carga" role="status">Descargando el tablero…</div></div>`
 const [file,save,status,box,full,autor,loader]=['input','.rd-save','[role=status]','.rd-digital','.rd-full','.rd-autor','.rd-carga'].map(s=>root.querySelector(s))
 const wide=()=>document.fullscreenElement===box||box.classList.contains('amplio')
 function sync(){full.textContent=wide()?'↙ Salir de pantalla completa':'⛶ Pantalla completa'}
 function escape(e){if(e.key==='Escape'){box.classList.remove('amplio');sync()}}
 full.onclick=async()=>{
   if(document.fullscreenElement===box)await document.exitFullscreen()
   else if(box.classList.contains('amplio'))box.classList.remove('amplio')
   else try{await box.requestFullscreen()}catch{box.classList.add('amplio')}
   sync()
 }
 const frame=document.createElement('iframe')
 frame.title='Estadísticas digitales'
 frame.sandbox='allow-scripts allow-downloads allow-modals'
 const [r,registro]=await Promise.all([fetch(new URL('tablero.html?v=100',import.meta.url)).then(async res=>{
   if(!res.ok)throw Error('No se encontró tablero.html')
   return res.text()
 }),id?getDocFromServer(version(id)).then(d=>d.data()):null])
 if(!vivo())return
 if(!r.includes('__SNAPSHOT__'))throw Error('Revisá la versión de tablero.html.')
 async function mostrarAutor(reg,ref){
   let quien=reg.uid===uid?nombre:''
   if(!quien&&!analista){
     try{
       const q=query(collection(db,'usuarios'),where('uidStats','==',reg.uid),limit(2))
       const users=await getDocsFromServer(q)
       if(users.size===1)quien=users.docs[0].data().nombre
     }catch{}
   }
   if(vivo()&&id===ref)autor.textContent='Última actualización'+(quien?' por '+quien:'')+' · '+reg.fecha.toDate().toLocaleString('es-SV',{timeZone:'America/El_Salvador'})
 }
 async function actualizar(ref){
   autor.textContent='Guardado por '+(nombre||'tu cuenta')
   try{await mostrarAutor((await getDocFromServer(version(ref))).data(),ref)}catch{}
 }
 function show(p){
   if(!vivo())return
   loader.style.display='flex';loader.textContent='Preparando gráficas y publicaciones…'
   frame.onload=()=>{loader.style.display='none';save.hidden=false}
   // app.js pasa false exclusivamente desde la ruta administrativa validada.
   frame.srcdoc=insertar(r.replace('data-revision="off"',analista===false?'data-revision="admin"':'data-revision="off"'),p)
   box.append(frame);file.hidden=true
   status.textContent=id?'Guardá los cambios antes de salir.':'Vista previa local. Guardá para publicar la primera versión.'
 }
 if(id){
   loader.textContent='Recuperando estadísticas…'
   show(await leer(registro.contenido.toUint8Array()))
   mostrarAutor(registro,id).catch(()=>{})
 }else{
   loader.style.display='none'
   file.hidden=false;status.textContent='Seleccioná LaRed_respaldo_2026-10.json desde tu equipo.'
   file.onchange=async()=>{try{const f=file.files[0];if(f)show(validar(JSON.parse(await f.text())))}catch(e){status.textContent=e.message}}
 }
 document.addEventListener('fullscreenchange',sync)
 document.addEventListener('keydown',escape)
 if(!vivo())return
 const off=auth.onAuthStateChanged(user=>{if(user?.uid!==uid)root.replaceChildren()})
 const observer=new MutationObserver(()=>{if(!root.isConnected||!root.contains(save)){off();observer.disconnect();document.removeEventListener("fullscreenchange",sync);document.removeEventListener("keydown",escape);window.removeEventListener('message',receive)}})
 observer.observe(document.body,{childList:true,subtree:true})
 let waiting=false,timer
 save.onclick=()=>{
  if(!vivo())return
  waiting=true;save.disabled=true;frame.contentWindow.postMessage('obtener','*')
  timer=setTimeout(()=>{waiting=false;save.disabled=false;status.textContent='El tablero aún no responde. Reintentá cuando cargue.'},6000)
 }
 async function receive(e){
  if(!waiting||!vivo()||e.source!==frame.contentWindow||!e.data?.draft)return
  clearTimeout(timer);waiting=false
  try{
   const p=validar(e.data.draft)
   if(!confirm('¿Guardar esta versión compartida con '+p.entries.length+' observaciones y '+p.reports.length+' archivos?'))return
   status.textContent='Guardando en Firestore…';const contenido=Bytes.fromUint8Array(await comprimir(p)), next=crypto.randomUUID()
   await runTransaction(db,async tx=>{
    const current=(await tx.get(head)).data()?.id??null
    if(!vivo()||current!==id)throw Error('La sesión o versión cambió. Guardá un respaldo local y volvé a abrir el módulo.')
    tx.set(version(next),{contenido,uid,fecha:serverTimestamp(),anterior:id})
    tx.set(head,{id:next})
   })
   id=next;status.textContent='Versión guardada correctamente.';actualizar(next)
  }catch(err){status.textContent='No se guardó. '+err.message}
  finally{save.disabled=false}
 }
 window.addEventListener('message',receive)
}
