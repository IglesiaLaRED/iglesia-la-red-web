import {auth,db} from "../../firebase.js";
import {collection,doc,getDocsFromServer,getDocFromServer,runTransaction} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

export async function renderUsuarios(root){
  const box=document.createElement("section");
  box.style.cssText="background:white;border-radius:18px;padding:22px;color:#172951;overflow-wrap:anywhere";
  root.replaceChildren(box);
  function el(parent,tag,text="",css=""){
    const n=document.createElement(tag);
    n.textContent=text;
    n.style.cssText=css;
    parent.append(n);
    return n;
  }
  const btn="padding:9px 14px;border-radius:9px;background:#19396f;color:white;margin:5px 5px 5px 0";
  const field="width:100%;border:1px solid #cad6df;padding:10px;border-radius:9px;margin:9px 0";
  const heading="font-weight:800;font-size:21px;margin-bottom:9px";
  const me=auth.currentUser;
  el(box,"h2","Usuarios de RED Stats",heading);
  const status=el(box,"p","Consultando perfiles…");
  status.setAttribute("role","status");
  try{
    if(!me?.emailVerified)throw Error("Necesitás una cuenta administrativa con correo verificado.");
    const email=me.email.toLowerCase();
    const profile=(await getDocFromServer(doc(db,"usuarios",email))).data();
    const active=p=>p.activo!==false && p.estado!=="inactivo";
    const consultaStats=profile?.rol==="comunicaciones" && profile.rolStats==="admin" && profile.activo===true && profile.uidStats===me.uid;
    if(!profile||!active(profile)||(!consultaStats&&!["admin","superadmin"].includes(profile.rol)))throw Error("Este perfil no puede abrir el directorio.");
    const edit=profile.rol==="superadmin" && (profile.uidStats===me.uid ||
      (email==="iglesialared3@gmail.com" && !("uidStats" in profile)));
    if(profile.rol==="superadmin"&&!edit)throw Error("Verificá el UID del perfil.");
    const read=async col=>(await getDocsFromServer(collection(db,col))).docs.map(s=>({id:s.id,p:s.data()}));
    const rows=await read("usuarios");
    const boats=edit?(await read("barcas")).sort((a,b)=>String(a.p.nombre).localeCompare(String(b.p.nombre))):[];
    if(auth.currentUser?.uid!==me.uid||!box.isConnected)return;
    status.textContent=edit?"Edición de nombres y asignaciones. Los permisos actuales se conservan.":"Solo consulta";
    const search=el(box,"input","",""+field);
    search.placeholder="Buscar por nombre, correo, rol o ministerio";
    search.setAttribute("aria-label",search.placeholder);
    const metrics=el(box,"div","","display:flex;flex-wrap:wrap;gap:10px;margin:12px 0");
    const enabled=rows.filter(r=>active(r.p)).length;
    for(const [title,num] of [["Perfiles",rows.length],["Habilitados",enabled],["Inactivos",rows.length-enabled],["Administradores",rows.filter(r=>["admin","superadmin"].includes(r.p.rol)).length]]){
      const tile=el(metrics,"div","","flex:1 1 125px;background:#eef6fb;padding:12px;border-radius:12px");
      el(tile,"span",title,"font-size:13px;color:#24617c");
      el(tile,"strong",String(num),"display:block;font-size:23px");
    }
    const filters=el(box,"div","","display:flex;gap:10px;flex-wrap:wrap");
    function filter(title,items){
      const sel=el(filters,"select","",field+";flex:1 1 155px");
      sel.setAttribute("aria-label",title);
      sel.add(new Option(title,""));
      for(const item of [...new Set(items.filter(Boolean))].sort())sel.add(new Option(item,item));
      sel.onchange=draw;return sel;
    }
    const role=p=>p.rolStats||p.rol;
    const roleFilter=filter("Todos los roles",rows.map(r=>role(r.p)));
    const ministry=filter("Todos los ministerios",rows.map(r=>r.p.ministerioStats));
    const state=filter("Todos los estados",["Habilitado","Inactivo"]);
    const count=el(box,"strong");
    const list=el(box,"div");
    const norm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    function draw(){
      list.replaceChildren();
      let total=0;
      for(const {id,p} of rows){
        if(!norm([id,p.nombre,p.rol,p.rolStats,p.ministerioStats].join(" ")).includes(norm(search.value)))continue;
        if(roleFilter.value&&roleFilter.value!==role(p))continue;
        if(ministry.value&&ministry.value!==p.ministerioStats)continue;
        if(state.value&&state.value!==(active(p)?"Habilitado":"Inactivo"))continue;
        total++;
        const card=el(list,"details","","border:1px solid #dae3eb;padding:15px;border-radius:12px;margin-top:10px");
        el(card,"summary",(p.nombre||id)+" · "+(p.rolStats||p.rol||"Sin rol")+" · "+(active(p)?"Habilitado en perfil":"Inactivo"),"cursor:pointer;font-weight:bold");
        el(card,"p",id);
        el(card,"p","Rol base · "+(p.rol||"—")+"   |   Ministerio · "+(p.ministerioStats||"—"));
        el(card,"p","Indicadores habilitados · "+(Object.keys(p).filter(k=>p[k]===true&&/^(puede|acceso)/.test(k)).join(", ")||"—"));
        const related=[p.rol,p.rolStats,p.ministerioStats,...[p.rolesStats,p.ministeriosStats].filter(Array.isArray).flat()]
          .some(v=>["barcas","anfitrion","anfitriona","anfitrion_barca","coordinador_barcas","administrador_barcas"].includes(norm(v).trim()));
        const ids=related?(p.barcasAsignadas??[]):[];
        if(!Array.isArray(ids)||ids.some(v=>typeof v!=="string")){el(card,"p","Revisar formato de asignaciones.");continue;}
        if(related)el(card,"p","Barcas asignadas · "+(ids.map(k=>boats.find(b=>b.id===k)?.p.nombre||k).join(", ")||"Ninguna"));
        if(!edit||id===email||["superadmin","admin"].includes(p.rol))continue;
        const open=el(card,"button","Editar",btn);
        open.onclick=()=>{
          open.hidden=true;
          const pane=el(card,"div");
          const name=el(el(pane,"label","Nombre del perfil compartido"),"input","",field);
          name.value=p.nombre||"";
          name.maxLength=100;
          if(related)el(pane,"p","Asignaciones de Barcas · Esta lista todavía no restringe los reportes.","color:#925200");
          const chosen=new Set(ids);
          if(related)for(const b of boats){
            const label=el(pane,"label","","display:block;padding:5px");
            const input=el(label,"input");
            input.type="checkbox";input.checked=chosen.has(b.id);
            label.append(" "+(b.p.nombre||b.id)+" · "+(b.p.anfitrion||b.id));
            input.onchange=()=>input.checked?chosen.add(b.id):chosen.delete(b.id);
          }
          const save=el(pane,"button","Guardar cambios",btn);
          const cancel=el(pane,"button","Cancelar",btn+";background:#52677a");
          cancel.onclick=()=>{pane.remove();open.hidden=false;};
          const msg=el(pane,"p");
          save.onclick=async()=>{
            const patch={};
            const value=name.value.trim();
            if(!value){msg.textContent="Escribí el nombre.";return;}
            if(value!==p.nombre)patch.nombre=value;
            if(related&&(chosen.size!==new Set(ids).size||ids.some(k=>!chosen.has(k))))patch.barcasAsignadas=[...chosen];
            if(!Object.keys(patch).length){msg.textContent="Sin cambios.";return;}
            if(!confirm("¿Actualizar "+Object.keys(patch).join(" y ")+" de "+id+"?"))return;
            save.disabled=cancel.disabled=true;
            try{
              await runTransaction(db,async tx=>{
                const ref=doc(db,"usuarios",id);
                const now=(await tx.get(ref)).data();
                if(!now||auth.currentUser?.uid!==me.uid||now.rol!==p.rol||Object.keys(patch).some(k=>JSON.stringify(now[k])!==JSON.stringify(p[k])))throw Error("Recargá el directorio antes de guardar.");
                tx.update(ref,patch);
              });
              Object.assign(p,patch);status.textContent="Cambios guardados en "+id;draw();
            }catch(e){msg.textContent="No se guardó. "+e.message;save.disabled=cancel.disabled=false;}
          };
        };
      }
      count.textContent=total+" de "+rows.length+" perfiles";
    }
    search.oninput=draw;draw();
  }catch(e){status.textContent=e.code==="permission-denied"?"Acceso denegado. Revisá el perfil y las reglas del directorio.":e.message;}
}
