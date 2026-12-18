import {doc,getDocFromServer,runTransaction,Bytes,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js'
import {validar,comprimir,leer,insertar} from './codec.js'
export async function abrir(root,auth,db,analista=false){
 const uid=auth.currentUser?.uid
 const vivo=()=>root.isConnected&&uid&&auth.currentUser?.uid===uid
 const head=doc(db,'digitalStats','actual')
 const version=id=>doc(db,'digitalHistorial',id)
 let id=(await getDocFromServer(head)).data()?.id??null
 if(!vivo())return
 if(!id&&analista){root.textContent='El administrador aún debe cargar el primer respaldo.';return}
 root.innerHTML='<section style="padding:16px;border-radius:15px;background:white;color:#172951"><b>Plataformas digitales</b><p>Los cambios quedan en memoria hasta guardar. Guardá antes de cambiar de módulo.</p><input aria-label="Respaldo inicial JSON" type="file" accept=".json" hidden><button style="background:#18366a;color:white;border-radius:9px;padding:10px" hidden>Guardar en RED Stats</button><p role="status"></p></section>'
 const [file,save,status]=['input','button','[role=status]'].map(s=>root.querySelector(s))
 const frame=document.createElement('iframe')
 frame.title='Estadísticas digitales'
 frame.sandbox='allow-scripts allow-downloads allow-modals'
 frame.style='border:0;width:100%;height:83vh;margin-top:12px'
 const r=await fetch(new URL('tablero.html',import.meta.url))
 const html=await r.text()
 if(!r.ok||!html.includes('__SNAPSHOT__'))throw Error('Falta el archivo del tablero.')
 function show(p){
  if(!vivo())return
  frame.srcdoc=insertar(html,p)
  root.append(frame);save.hidden=false;file.hidden=true
  status.textContent=id?'Versión cargada · '+id:'Vista previa local. Guardá para publicar la primera versión.'
 }
 if(id){
  const registro=(await getDocFromServer(version(id))).data()
  show(await leer(registro.contenido.toUint8Array()))
  status.textContent='Último guardado · '+registro.fecha.toDate().toLocaleString('es-SV',{timeZone:'America/El_Salvador'})+(analista?'':' · UID '+registro.uid)
 }
 else{
  file.hidden=false;status.textContent='Seleccioná LaRed_respaldo_2026-10.json desde tu equipo.'
  file.onchange=async()=>{try{const f=file.files[0];if(f)show(validar(JSON.parse(await f.text())))}catch(e){status.textContent=e.message}}
 }
 if(!vivo())return
 const off=auth.onAuthStateChanged(user=>{if(user?.uid!==uid)root.replaceChildren()})
 const observer=new MutationObserver(()=>{if(!root.isConnected||!root.contains(save)){off();observer.disconnect();window.removeEventListener('message',receive)}})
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
   const contenido=Bytes.fromUint8Array(await comprimir(p)), next=crypto.randomUUID()
   await runTransaction(db,async tx=>{
    const current=(await tx.get(head)).data()?.id??null
    if(!vivo()||current!==id)throw Error('La sesión o versión cambió. Guardá un respaldo local y volvé a abrir el módulo.')
    tx.set(version(next),{contenido,uid,fecha:serverTimestamp(),anterior:id})
    tx.set(head,{id:next})
   })
   id=next;status.textContent='Versión guardada · '+id
  }catch(err){status.textContent='No se guardó. '+err.message}
  finally{save.disabled=false}
 }
 window.addEventListener('message',receive)
}
