// RED STATS · Vuelve a Casa 2027 · Iglesia La RED
import { collection, doc, getDocsFromServer, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
const REG="vuelveACasa2027", SEG="vuelveACasa2027Seguimiento";
const EST={
  solicitada:"Solicitada", preparada:"Preparada", entregada_servidor:"En manos del servidor",
  entregada_invitado:"Entregada a la persona", regreso:"Regreso confirmado", anulada:"Anulada / duplicada"
};
const avancados=new Set(["preparada","entregada_servidor","entregada_invitado","regreso"]);
const enManos=new Set(["entregada_servidor","entregada_invitado","regreso"]);
const entregadas=new Set(["entregada_invitado","regreso"]);
const normal=v=>String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const fecha=v=>v?.toDate? v.toDate():null;
const fmt=v=>v?new Intl.DateTimeFormat("es-SV",{dateStyle:"short",timeStyle:"short",timeZone:"America/El_Salvador"}).format(v):"Sin fecha";
const num=v=>v.toLocaleString("es-SV");
function el(tag,cls="",text=""){
  const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;
}
function add(parent,...nodes){parent.append(...nodes);return parent;}
function boton(label,cls=""){const b=el("button","vc-btn "+cls,label);b.type="button";return b;}
function option(value,label){const o=el("option","",label);o.value=value;return o;}
// Exportación XLSX local, sin dependencias externas ni transferencia de datos.
function xmlText(v){
  return String(v??"").replace(/_x[0-9a-fA-F]{4}_/g,m=>"_x005F_"+m.slice(1))
    .replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,"")
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}
function zipXlsx(files){
  const enc=new TextEncoder(), chunks=[], central=[];
  const table=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
  const crc=b=>{let c=0xffffffff;for(const v of b)c=table[(c^v)&255]^(c>>>8);return (c^0xffffffff)>>>0;};
  const block=(n,fields)=>{const b=new Uint8Array(n),d=new DataView(b.buffer);for(const [o,v,s] of fields)s===2?d.setUint16(o,v,true):d.setUint32(o,v,true);return b;};
  let offset=0,cdSize=0;
  for(const [path,xml] of Object.entries(files)){
    const name=enc.encode(path),data=enc.encode(xml),c=crc(data),n=data.length,l=name.length;
    const h=block(30,[[0,0x04034b50],[4,20,2],[12,33,2],[14,c],[18,n],[22,n],[26,l,2]]);
    const d=block(46,[[0,0x02014b50],[4,20,2],[6,20,2],[14,33,2],[16,c],[20,n],[24,n],[28,l,2],[42,offset]]);
    chunks.push(h,name,data);central.push(d,name);offset+=30+l+n;cdSize+=46+l;
  }
  const count=Object.keys(files).length;
  return new Blob([...chunks,...central,block(22,[[0,0x06054b50],[8,count,2],[10,count,2],[12,cdSize],[16,offset]])],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}
function xlsxBook(sheet,head,rows,widths){
  const ns="http://schemas.openxmlformats.org/spreadsheetml/2006/main",rel="http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    pkg="http://schemas.openxmlformats.org/package/2006/relationships",decl='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const col=i=>String.fromCharCode(65+i), range="A1:"+col(head.length-1)+(rows.length+1);
  const cells=[head,...rows].map((row,i)=>'<row r="'+(i+1)+'"'+(i===0?' ht="36" customHeight="1"':'')+'>'+row.map((v,j)=>{
    const ref=col(j)+(i+1),style=i===0?1:2;
    return typeof v==="number"&&Number.isFinite(v)?'<c r="'+ref+'" s="'+style+'"><v>'+v+'</v></c>':
      '<c r="'+ref+'" s="'+style+'" t="inlineStr"><is><t xml:space="preserve">'+xmlText(v)+'</t></is></c>';
  }).join("")+'</row>').join("");
  const cols=widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join("");
  const styles='<styleSheet xmlns="'+ns+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF183769"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyAlignment="1" applyFont="1" applyFill="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  return zipXlsx({
    "[Content_Types].xml":decl+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
    "_rels/.rels":decl+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    "xl/workbook.xml":decl+'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="'+xmlText(sheet)+'" sheetId="1" r:id="rId1"/></sheets></workbook>',
    "xl/_rels/workbook.xml.rels":decl+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+rel+'/styles" Target="styles.xml"/></Relationships>',
    "xl/styles.xml":decl+styles,
    "xl/worksheets/sheet1.xml":decl+'<worksheet xmlns="'+ns+'"><dimension ref="'+range+'"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>'+cols+'</cols><sheetData>'+cells+'</sheetData><autoFilter ref="'+range+'"/></worksheet>'
  });
}
function downloadRows(filename,sheet,head,rows,widths){
  const url=URL.createObjectURL(xlsxBook(sheet,head,rows,widths));
  const a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function downloadExcel(rows){
  downloadRows("Vuelve_a_Casa_2027.xlsx","Registro de invitaciones",["Fecha (El Salvador)","Servidor que invita","Persona invitada","Estado","Solicitudes vigentes al mismo nombre","Servidores distintos por nombre","Observación"],
    rows.map(r=>[fmt(r.fecha),r.servidor,r.invitado,EST[r.estado],r.grupoN??0,r.grupoServidores??0,
      [r.multi?"Varios servidores":"",r.repetida?"Revisar mismo servidor":"",r.contactosDistintos?"Verificar identidad":""].filter(Boolean).join(" · ")]),[25,36,37,26,25,25,42]);
}
function downloadGrupos(grupos){
  downloadRows("Vuelve_a_Casa_2027_por_invitado.xlsx","Por invitado",["Nombre invitado","Solicitudes vigentes","Servidores por nombre","Quiénes invitan (solicitudes)","Revisión"],
    grupos.map(g=>[g.nombre,g.n,g.servidores.size,[...g.servidores.values()].map(v=>v.nombre+" ("+v.n+")").join("; "),
      [g.repetida?"Revisar mismo servidor":"",g.contactos.size>1?"Verificar identidad":""].filter(Boolean).join(" · ")]),[37,22,24,60,35]);
}
function counts(rows){
  const active=rows.filter(r=>r.estado!=="anulada");
  return {recibidas:rows.length,activas:active.length,preparadas:active.filter(r=>avancados.has(r.estado)).length,
    manos:active.filter(r=>enManos.has(r.estado)).length,entregadas:active.filter(r=>entregadas.has(r.estado)).length,
    regreso:active.filter(r=>r.estado==="regreso").length,pendientes:active.filter(r=>!entregadas.has(r.estado)).length,
    anuladas:rows.length-active.length,servidores:new Set(active.map(r=>normal(r.servidor))).size};
}
// Cada solicitud se conserva. La agrupación por texto no identifica personas de forma inequívoca.
const claveNombre=(v,id)=>normal(v)||"sin-nombre:"+id;
function agruparInvitados(rows){
  const grupos=new Map();
  for(const r of rows){
    if(r.estado==="anulada")continue;
    const k=claveNombre(r.invitado,r.id), sk=claveNombre(r.servidor,r.id);
    let g=grupos.get(k);
    if(!g){g={key:k,nombre:r.invitado,n:0,servidores:new Map(),contactos:new Set(),repetida:false};grupos.set(k,g);}
    const v=g.servidores.get(sk)||{nombre:r.servidor,n:0};
    g.n++;v.n++;g.servidores.set(sk,v);
    if(v.n>1)g.repetida=true;
    const contacto=String(r.contacto||"").trim().toLowerCase().replace(/\s+/g,"");
    if(contacto)g.contactos.add(contacto);
  }
  return [...grupos.values()].sort((a,b)=>b.servidores.size-a.servidores.size||b.n-a.n||a.nombre.localeCompare(b.nombre,"es"));
}
function marcarDuplicadas(rows){
  const grupos=agruparInvitados(rows), mapa=new Map(grupos.map(g=>[g.key,g]));
  for(const r of rows){
    const g=r.estado==="anulada"?null:mapa.get(claveNombre(r.invitado,r.id));
    r.grupoN=g?.n??0;r.grupoServidores=g?.servidores.size??0;
    r.multi=r.grupoServidores>1;
    r.repetida=(g?.servidores.get(claveNombre(r.servidor,r.id))?.n??0)>1;
    r.contactosDistintos=(g?.contactos.size??0)>1;
  }
  return grupos;
}
function resumen(rows){
  const t=counts(rows),g=agruparInvitados(rows);
  return ["IGLESIA LA RED · VUELVE A CASA 2027","DONDE TODOS CABEMOS","",
    "Solicitudes recibidas: "+num(t.recibidas),"Vigentes: "+num(t.activas),
    "Nombres distintos de invitados (aprox.): "+num(g.length),
    "Nombres invitados por varios servidores: "+num(g.filter(x=>x.servidores.size>1).length),
    "Preparadas o avanzadas: "+num(t.preparadas),
    "En manos del servidor o entregadas: "+num(t.manos),"Entregadas a la persona: "+num(t.entregadas),
    "Pendientes de entrega final: "+num(t.pendientes),"Regresos confirmados: "+num(t.regreso),
    "Anuladas/duplicadas: "+num(t.anuladas),"Servidores por nombre: "+num(t.servidores),
    "", "Cifras por solicitud registrada; los estados avanzados son acumulativos. HAGEO 2:9"].join("\n");
}
function printResumen(rows){
  const w=window.open("","_blank","width=740,height=900");
  if(!w)throw new Error("Ventana de impresión bloqueada");
  w.opener=null;
  const d=w.document;d.title="Vuelve a Casa 2027 · Resumen";
  const sty=d.createElement("style");
  sty.textContent="body{font:16px Arial;color:#17284f;margin:32px}h1{margin:0 0 14px}header{background:#182951;color:#fff;padding:26px;border-bottom:5px solid #20bcc5;border-radius:12px}pre{white-space:pre-wrap;line-height:1.8;font:inherit}footer{margin-top:24px;border-top:1px solid #cfdbe5;padding-top:12px}@media print{body{margin:12mm}header{print-color-adjust:exact;-webkit-print-color-adjust:exact}}";
  d.head.append(sty);
  const h=d.createElement("header"), title=d.createElement("h1"), subtitle=d.createElement("div");
  title.textContent="Vuelve a Casa 2027";subtitle.textContent="Iglesia La RED · Resumen de campaña";h.append(title,subtitle);
  const p=d.createElement("pre");p.textContent=resumen(rows);
  const ft=d.createElement("footer");ft.textContent="Corte de consulta: "+fmt(new Date())+" · Sin nombres ni datos de contacto.";
  d.body.append(h,p,ft);w.focus();w.print();
}
export async function renderVuelveACasa(panel,auth,db,puedeEditar){
  const uid=auth.currentUser?.uid;if(!uid)return;
  const shadow=panel.attachShadow({mode:"open"});
  const style=el("style");
  style.textContent=`
    :host{display:block;min-width:0;width:100%;max-width:100%;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#182b51}
    *{box-sizing:border-box}button,input,select{font:inherit}button{cursor:pointer}button:disabled{cursor:wait;opacity:.6}
    .vc{display:grid;grid-template-columns:minmax(0,1fr);min-width:0;width:100%;gap:16px;padding:4px 0 22px}.vc>*{min-width:0;max-width:100%}.vc-header>div{min-width:0;overflow-wrap:anywhere}.vc-header{background:linear-gradient(112deg,#17264d,#224c8a 65%,#128398);color:white;border-radius:19px;padding:24px 28px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
    .vc-header h1{font-size:clamp(25px,3vw,40px);line-height:1.15;margin:4px 0 8px;font-weight:850;letter-spacing:-.035em}.vc-eyebrow{font-size:11px;letter-spacing:.13em;font-weight:750;color:#a4edf2}.vc-sub{margin:0;font-size:14px;color:#e4f4f9}
    .vc-badge{padding:8px 12px;background:#ffffff20;border:1px solid #ffffff45;border-radius:99px;font-size:12px;font-weight:700;white-space:nowrap}
    .vc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}
    .vc-stat,.vc-box{background:white;border:1px solid #e0e7ef;border-radius:15px;padding:18px;box-shadow:0 2px 6px #142b4f08}
    .vc-stat span{display:block;font-size:12px;color:#586b83;font-weight:650}.vc-stat strong{display:block;font-size:32px;margin-top:5px;letter-spacing:-1px}.vc-stat small{font-size:11px;color:#64748b}.vc-stat.accent{border-top:3px solid #18a6b5}
    .vc-box h2{font-size:18px;margin:0 0 8px}.vc-progress{height:12px;background:#dce8ef;border-radius:10px;overflow:hidden;margin:12px 0}.vc-progress i{display:block;height:100%;background:linear-gradient(90deg,#0d5c9d,#19b3b4);border-radius:10px}
    .vc-toolbar{display:flex;flex-wrap:wrap;align-items:end;gap:9px;margin:12px 0}.vc-field{display:grid;gap:5px;flex:1;min-width:150px;color:#5c6c82;font-size:12px;font-weight:650}.vc-field input,.vc-field select,.vc-status{padding:9px 10px;border:1px solid #d5e0e8;border-radius:8px;background:white;color:#1c3158;min-width:0}
    .vc-btn{font-size:13px;font-weight:650;border:1px solid #d5e0e8;color:#203b68;background:white;border-radius:8px;padding:10px 13px}.vc-btn:hover{background:#eaf5fa}.vc-primary{background:#1d3b74;color:white;border-color:#1d3b74}.vc-primary:hover{background:#274f92}.vc-muted{font-size:12px;color:#64748b;margin:5px 0}.vc-msg{font-size:13px;padding:10px 12px;border-radius:10px;background:#e6f5f6;color:#14616a}.vc-error{background:#fff0f0;color:#a33232}
    .vc-tablewrap{overflow:auto;min-width:0;width:100%;max-width:100%}table{border-collapse:collapse;width:100%;font-size:13px;text-align:left}th{background:#eef4f9;color:#345172;font-size:11px;text-transform:uppercase;letter-spacing:.03em;padding:11px;white-space:nowrap}td{border-bottom:1px solid #e7edf2;padding:11px;vertical-align:middle;overflow-wrap:anywhere}td:first-child{white-space:nowrap}.vc-person{font-weight:700}.vc-tag{font-size:10px;color:#8a5808;background:#fff1cc;border-radius:8px;padding:4px 7px;display:inline-block;margin-top:4px}.vc-pill{border-radius:7px;display:inline-block;padding:5px 8px;font-weight:650;font-size:11px;background:#e8eff9;color:#234978}.vc-pill.done{background:#dcf6e9;color:#18603d}.vc-pill.off{background:#f1f2f5;color:#666}.vc-footer{color:#6b7f96;text-align:center;font-size:11px}.vc-pages{display:flex;gap:9px;align-items:center;justify-content:flex-end;margin-top:12px}.vc-pages span{font-size:12px;color:#64748b}
    .vc-multi{background:#e1f7ef;color:#146348;border-radius:7px;font-size:11px;font-weight:700;padding:5px 8px;display:inline-block;margin:4px 4px 0 0}.vc-group-n{font-size:17px;font-weight:800;color:#164b79}.vc-group-list{margin:0;padding-left:19px;line-height:1.6}.vc-group-list li{padding:2px 0}.vc-group-note{max-width:620px;white-space:normal}
    .vc-rank{display:grid;gap:8px;margin-top:10px}.vc-rank div{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e8eef4;padding:7px 0;font-size:13px}.vc-rank span{font-weight:650}.vc-rank b{color:#0e7490}
    .vc-jumps{display:none}.vc-rank div>span{min-width:0;overflow-wrap:anywhere}.vc-rank div>b{min-width:0;text-align:right}
    @media(max-width:760px){
      .vc{gap:12px;padding:2px 0 16px}.vc-header{padding:19px 15px;gap:10px;border-radius:14px}.vc-header h1{font-size:26px;line-height:1.1}.vc-eyebrow{font-size:9px;letter-spacing:.08em}.vc-sub{font-size:13px;line-height:1.4}
      .vc-badge{font-size:11px;padding:5px 9px;white-space:normal}.vc-msg{font-size:12px;line-height:1.45;overflow-wrap:anywhere}
      .vc-box{padding:13px;border-radius:12px}.vc-box h2{font-size:17px;line-height:1.25}.vc-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.vc-stat{padding:12px 10px;min-width:0;overflow-wrap:anywhere;border-radius:11px}.vc-stat span{font-size:11.5px;line-height:1.3}.vc-stat strong{font-size:28px;line-height:1.15;margin:6px 0}.vc-stat small{font-size:10.5px;line-height:1.3;display:block}.vc-stat:last-child:nth-child(odd){grid-column:1/-1}
      .vc-toolbar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.vc-field{min-width:0;width:100%;grid-column:1/-1}.vc-field input,.vc-field select{font-size:14px;width:100%;max-width:100%;min-height:43px}.vc-btn{min-height:43px;padding:9px 10px;white-space:normal;overflow-wrap:anywhere;font-size:12px}.vc-toolbar .vc-btn:last-child:nth-child(odd){grid-column:1/-1}
      .vc-jumps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.vc-jumps .vc-btn{min-height:40px;padding:6px 4px}
      .vc-tablewrap{overflow:visible}.vc-tablewrap table{display:block;min-width:0;max-width:100%;width:100%;font-size:13px;border-collapse:separate}
      .vc-tablewrap thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
      .vc-tablewrap tbody{display:grid;gap:10px;min-width:0;max-width:100%}
      .vc-tablewrap tbody tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 12px;border:1px solid #dce6ee;border-radius:12px;padding:12px;background:#fbfdff;min-width:0;max-width:100%;align-items:start}
      .vc-tablewrap td{display:block;min-width:0;max-width:100%;padding:0;border:0;white-space:normal;overflow-wrap:anywhere;line-height:1.45}
      .vc-tablewrap td::before{content:attr(data-label);display:block;font-size:10px;font-weight:750;color:#58708b;letter-spacing:.01em;margin-bottom:4px;line-height:1.2}
      .vc-tablewrap td:not([data-label]){grid-column:1/-1}
      .vc-tablewrap td:not([data-label])::before{display:none}
      .vc-group-table td:nth-child(1),.vc-group-table td:nth-child(4){grid-column:1/-1}
      .vc-group-table td:nth-child(2),.vc-group-table td:nth-child(3){background:#eef5f9;padding:9px;border-radius:8px}
      .vc-group-table td:nth-child(4){border-top:1px solid #e2ebf1;padding-top:9px}.vc-group-table .vc-group-n{font-size:23px}.vc-group-list{padding-left:17px}
      .vc-person{font-size:15px;line-height:1.3}.vc-tag,.vc-multi{font-size:10px;white-space:normal;max-width:100%;line-height:1.3}
      .vc-record-table td{grid-column:1/-1}.vc-record-table td[data-label="Fecha"]{grid-row:1;grid-column:1/-1;font-size:11px;color:#52687e}
      .vc-record-table td[data-label="Persona invitada"]{grid-row:2}.vc-record-table td[data-label="Servidor que invita"]{grid-row:3}
      .vc-record-table td[data-label="Seguimiento"]{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px;align-items:center;border-top:1px solid #e2ebf1;padding-top:9px}
      .vc-record-table td[data-label="Seguimiento"]::before{grid-column:1/-1;margin:0}
      .vc-record-table .vc-status{width:100%;max-width:100%;min-width:0;font-size:13px;min-height:43px}.vc-record-table td[data-label="Seguimiento"] .vc-btn{margin-left:0!important}
      .vc-rank div{align-items:flex-start;gap:10px;font-size:12px}.vc-rank div>span{flex:1}.vc-rank div>b{flex:0 1 42%;overflow-wrap:anywhere}
      .vc-pages{justify-content:space-between;gap:5px;align-items:center}.vc-pages .vc-btn{min-height:36px;padding:6px 8px}.vc-pages span{text-align:center;font-size:11px}
    }
    @media(max-width:340px){.vc-stat{padding:9px 7px}.vc-header h1{font-size:23px}.vc-box{padding:10px}.vc-jumps{grid-template-columns:repeat(2,minmax(0,1fr))}.vc-record-table td[data-label="Seguimiento"]{grid-template-columns:minmax(0,1fr)}}

  `;
  const root=el("section","vc");shadow.append(style,root);
  const header=el("header","vc-header"), intro=el("div");
  add(intro,el("div","vc-eyebrow","IGLESIA LA RED · DONDE TODOS CABEMOS"),el("h1","","Vuelve a Casa 2027"),el("p","vc-sub","Control de invitaciones físicas y seguimiento."));
  add(header,intro,el("div","vc-badge",puedeEditar?"Gestión autorizada":"Solo consulta"));
  const msg=el("div","vc-msg","Consultando registros en Firestore…");msg.setAttribute("role","status");msg.setAttribute("aria-live","polite");
  const kpis=el("div","vc-grid"), progress=el("section","vc-box"), ranking=el("section","vc-box"), grupoPanel=el("section","vc-box"), records=el("section","vc-box");
  const statusBox=el("div","vc-toolbar");
  const buscar=el("input");buscar.placeholder="Nombre del servidor o invitado";buscar.type="search";
  const filtro=el("select");filtro.append(option("","Todos los estados"),...Object.entries(EST).map(([k,v])=>option(k,v)));
  const duplicados=el("select");duplicados.append(option("","Todos los registros"),option("multi","Varios servidores"),option("si","Revisar mismo servidor"),option("contacto","Verificar identidad"));
  const label=(txt,node)=>add(el("label","vc-field"),el("span","",txt),node);
  const refrescar=boton("Actualizar","vc-primary"), exportar=boton("Descargar Excel (.xlsx)"), copiar=boton("Copiar resumen"), imprimir=boton("Imprimir / PDF");
  const contacto=el("input");contacto.type="checkbox";const contactLabel=el("label","vc-muted");add(contactLabel,contacto,document.createTextNode(" Mostrar contacto"));
  add(statusBox,label("Buscar",buscar),label("Estado",filtro),label("Revisión",duplicados),refrescar,exportar,copiar,imprimir);
  const result=el("p","vc-muted"), tablewrap=el("div","vc-tablewrap"), pages=el("div","vc-pages");
  const prev=boton("Anterior"), next=boton("Siguiente"), pageLabel=el("span");add(pages,prev,pageLabel,next);
  add(records,el("h2","","Registro de invitaciones"),statusBox,contactLabel,result,tablewrap,pages);
  const buscarGrupo=el("input");buscarGrupo.type="search";buscarGrupo.placeholder="Buscar invitado o servidor";
  const filtroGrupo=el("select");filtroGrupo.append(option("","Todos los invitados"),option("multi","Varios servidores"),option("repetida","Revisar mismo servidor"),option("contacto","Verificar identidad"));
  const exportarGrupo=boton("Exportar por invitado / Excel"), grupoResult=el("p","vc-muted"), grupoWrap=el("div","vc-tablewrap");
  const grupoPrev=boton("Anterior"),grupoNext=boton("Siguiente"),grupoLabel=el("span");
  add(grupoPanel,el("h2","","Invitaciones por persona invitada"),el("p","vc-muted","Cada servidor cuenta. Los nombres coincidentes se agrupan para consultar quiénes invitaron, sin fusionar ni eliminar solicitudes. Los posibles homónimos o alias requieren verificación."),
    add(el("div","vc-toolbar"),label("Buscar",buscarGrupo),label("Mostrar",filtroGrupo),exportarGrupo),
    grupoResult,grupoWrap,add(el("div","vc-pages"),grupoPrev,grupoLabel,grupoNext));
  const jumps=el("nav","vc-jumps");jumps.setAttribute("aria-label","Ir a sección");
  for(const [name,target] of [["Invitados",grupoPanel],["Servidores",ranking],["Registro",records]]){
    const b=boton(name);b.onclick=()=>target.scrollIntoView({block:"start",behavior:"auto"});jumps.append(b);target.style.scrollMarginTop="80px";
  }
  add(root,header,jumps,msg,kpis,progress,grupoPanel,ranking,records,el("footer","vc-footer","VUELVE A CASA · HAGEO 2:9"));
  let rows=[],grupos=[],ready=false,busy=false,page=0,grupoPage=0;const size=window.matchMedia("(max-width:760px)").matches?8:20;
  function mensaje(v,bad=false){msg.textContent=v;msg.className="vc-msg"+(bad?" vc-error":"");}
  function live(){return panel.isConnected&&auth.currentUser?.uid===uid;}
  function filtered(){const q=normal(buscar.value);return rows.filter(r=>(!filtro.value||r.estado===filtro.value)&&(!duplicados.value||(duplicados.value==="multi"&&r.multi)||(duplicados.value==="si"&&r.repetida)||(duplicados.value==="contacto"&&r.contactosDistintos))&&(!q||normal(r.servidor+" "+r.invitado).includes(q)));}
  function controls(){[exportar,copiar,imprimir,buscar,filtro,duplicados,contacto,prev,next,buscarGrupo,filtroGrupo,exportarGrupo,grupoPrev,grupoNext].forEach(x=>x.disabled=!ready||busy);refrescar.disabled=busy;}
  function renderStats(){
    const t=counts(rows);kpis.replaceChildren();
    for(const [name,value,detail,accent] of [
      ["Solicitudes recibidas",t.recibidas,"Incluye registros anulados",false],
      ["Invitaciones vigentes",t.activas,"Excluye anuladas",false],
      ["Nombres de invitados",grupos.length,"Agrupación por nombre, aproximada",true],
      ["Invitados por varios servidores",grupos.filter(g=>g.servidores.size>1).length,"Por nombres escritos distintos",true],
      ["Preparadas",t.preparadas,"Incluye etapas posteriores",false],
      ["En manos del servidor",t.manos,"Incluye entregas finales",false],
      ["Entregadas a la persona",t.entregadas,"Incluye regresos",true],
      ["Pendientes de entrega",t.pendientes,"Solicitudes vigentes",false],
      ["Regresos confirmados",t.regreso,"Solo confirmación manual",true]
    ]){
      const c=el("article","vc-stat"+(accent?" accent":""));add(c,el("span","",name),el("strong","",num(value)),el("small","",detail));kpis.append(c);
    }
    const pct=t.activas?Math.round(t.entregadas/t.activas*100):null;
    const bar=el("div","vc-progress"),fill=el("i");fill.style.width=(pct??0)+"%";bar.append(fill);
    progress.replaceChildren(el("h2","","Avance de entrega"),el("p","vc-muted",pct===null?"Sin solicitudes vigentes":num(t.entregadas)+" de "+num(t.activas)+" invitaciones vigentes entregadas ("+pct+" %)"),bar,
      el("p","vc-muted",num(t.anuladas)+" anuladas · "+num(rows.filter(r=>r.repetida).length)+" solicitudes repetidas del mismo servidor (solo revisar; no se eliminan automáticamente)."));
    const por=new Map();
    for(const r of rows.filter(r=>r.estado!=="anulada")){
      const key=normal(r.servidor);const v=por.get(key)||{nombre:r.servidor,n:0,ent:0};v.n++;if(entregadas.has(r.estado))v.ent++;por.set(key,v);
    }
    const ranked=[...por.values()].sort((a,b)=>b.n-a.n||a.nombre.localeCompare(b.nombre,"es"));
    const list=el("div","vc-rank");
    ranked.slice(0,10).forEach(v=>list.append(add(el("div"),el("span","",v.nombre),el("b","",num(v.ent)+" entregadas / "+num(v.n)+" vigentes"))));
    ranking.replaceChildren(el("h2","","Invitaciones por servidor"),el("p","vc-muted",num(ranked.length)+" servidores agrupados por nombre escrito. Se muestran hasta 10; no equivale a identidad verificada."),list);
  }
  function gruposFiltrados(){
    const q=normal(buscarGrupo.value),f=filtroGrupo.value;
    return grupos.filter(g=>(!f||(f==="multi"&&g.servidores.size>1)||(f==="repetida"&&g.repetida)||(f==="contacto"&&g.contactos.size>1))
      &&(!q||normal(g.nombre).includes(q)||[...g.servidores.values()].some(v=>normal(v.nombre).includes(q))));
  }
  function renderGrupos(){
    if(!ready)return;
    const all=gruposFiltrados();grupoPage=Math.min(grupoPage,Math.max(0,Math.ceil(all.length/size)-1));
    grupoResult.textContent=num(all.length)+" nombres de invitados · "+num(all.reduce((n,g)=>n+g.n,0))+" solicitudes vigentes.";
    const table=el("table","vc-group-table"),head=el("thead"),h=el("tr"),body=el("tbody");
    const columnas=["Persona invitada","Solicitudes","Servidores distintos","Quiénes invitaron"];
    columnas.forEach(x=>{const th=el("th","",x);th.scope="col";h.append(th)});head.append(h);
    for(const g of all.slice(grupoPage*size,(grupoPage+1)*size)){
      const r=el("tr"),nombre=el("td");nombre.append(el("div","vc-person",g.nombre));
      if(g.servidores.size>1)nombre.append(el("span","vc-multi","Invitada por varios servidores"));
      if(g.repetida)nombre.append(el("span","vc-tag","Revisar mismo servidor"));
      if(g.contactos.size>1)nombre.append(el("span","vc-tag","Contactos distintos: verificar identidad"));
      const quienes=el("ul","vc-group-list");
      for(const v of g.servidores.values())quienes.append(el("li","",v.nombre+(v.n>1?" · "+num(v.n)+" solicitudes":"")));
      add(r,nombre,el("td","vc-group-n",num(g.n)),el("td","vc-group-n",num(g.servidores.size)),add(el("td"),quienes));Array.from(r.children).forEach((cell,i)=>cell.dataset.label=columnas[i]);body.append(r);
    }
    if(!all.length){const r=el("tr"),t=el("td","","No hay nombres que coincidan.");t.colSpan=4;r.append(t);body.append(r);}
    add(table,head,body);grupoWrap.replaceChildren(table);
    grupoLabel.textContent="Página "+(grupoPage+1)+" de "+Math.max(1,Math.ceil(all.length/size));
    grupoPrev.disabled=busy||grupoPage===0;grupoNext.disabled=busy||(grupoPage+1)*size>=all.length;
  }
  function renderTable(){
    if(!ready)return;
    const all=filtered();page=Math.min(page,Math.max(0,Math.ceil(all.length/size)-1));
    result.textContent=num(all.length)+" registros · "+num(rows.length)+" en total. La búsqueda no altera los indicadores generales.";
    const table=el("table","vc-record-table"),thead=el("thead"),tr=el("tr");
    const columnas=["Fecha","Servidor que invita","Persona invitada",...(contacto.checked?["Contacto"]:[]),"Estado",...(puedeEditar?["Seguimiento"]:[])];
    columnas.forEach(x=>{const th=el("th","",x);th.scope="col";tr.append(th)});
    thead.append(tr);table.append(thead);const body=el("tbody");
    for(const r of all.slice(page*size,(page+1)*size)){
      const row=el("tr");add(row,el("td","",fmt(r.fecha)),el("td","",r.servidor));
      const person=el("td");person.append(el("div","vc-person",r.invitado));if(r.multi)person.append(el("span","vc-multi",num(r.grupoServidores)+" servidores · "+num(r.grupoN)+" solicitudes"));if(r.repetida)person.append(el("span","vc-tag","Revisar mismo servidor"));if(r.contactosDistintos)person.append(el("span","vc-tag","Verificar identidad"));row.append(person);
      if(contacto.checked)row.append(el("td","",r.contacto||"No proporcionado"));
      const cell=el("td");cell.append(el("span","vc-pill "+(entregadas.has(r.estado)?"done":r.estado==="anulada"?"off":""),EST[r.estado]));
      if(r.actualizado)cell.append(el("div","vc-muted",fmt(r.actualizado)));row.append(cell);
      if(puedeEditar){
        const change=el("td"), select=el("select","vc-status");select.setAttribute("aria-label","Estado de "+r.invitado);
        select.append(...Object.entries(EST).map(([k,v])=>option(k,v)));select.value=r.estado;
        const save=boton("Guardar","vc-primary");save.style.marginLeft="5px";save.disabled=busy;
        save.onclick=async()=>{
          const estado=select.value;if(estado===r.estado)return;
          if(estado==="anulada"&&!confirm("¿Anular esta solicitud? Se conservará el registro original."))return;
          if(estado==="regreso"&&!confirm("¿Confirmás que la persona regresó a la iglesia?"))return;
          if(!live()||busy)return;
          busy=true;controls();save.disabled=true;
          try{
            await runTransaction(db,async tx=>{
              const ref=doc(db,SEG,r.id),snap=await tx.get(ref),data=snap.exists()?snap.data():null;
              const revision=data?.revision??0;
              if(revision!==r.revision)throw Error("revision");
              tx.set(ref,{estado,actualizadoPor:uid,actualizadoEn:serverTimestamp(),revision:revision+1});
            });
            if(live())await load("Seguimiento guardado.");
          }catch(e){if(live()){mensaje(e.message==="revision"?"Otro usuario cambió este registro. Actualizá antes de guardar.":"No se pudo guardar el seguimiento. Revisá tu conexión o permiso.",true);}}
          finally{busy=false;if(live()){controls();renderTable();renderGrupos();}}
        };add(change,select,save);row.append(change);
      }
      Array.from(row.children).forEach((cell,i)=>cell.dataset.label=columnas[i]);body.append(row);
    }
    if(!all.length){const r=el("tr"),td=el("td","","No hay registros que coincidan.");td.colSpan=columnas.length;r.append(td);body.append(r);}
    table.append(body);tablewrap.replaceChildren(table);
    pageLabel.textContent="Página "+(page+1)+" de "+Math.max(1,Math.ceil(all.length/size));prev.disabled=busy||page===0;next.disabled=busy||(page+1)*size>=all.length;
  }
  async function load(ok=""){
    if(!live())return;busy=true;controls();mensaje("Actualizando desde Firestore…");
    try{
      const [base,seguimiento]=await Promise.all([getDocsFromServer(collection(db,REG)),getDocsFromServer(collection(db,SEG))]);
      if(!live())return;
      const map=new Map(seguimiento.docs.map(d=>[d.id,d.data()]));
      rows=base.docs.map(d=>{const v=d.data(),s=map.get(d.id);
        return {id:d.id,servidor:v.servidor,invitado:v.invitado,contacto:v.contacto,fecha:fecha(v.fechaRegistro),
          estado:s?.estado||"solicitada",revision:s?.revision||0,actualizado:fecha(s?.actualizadoEn)};
      });
      if(rows.some(r=>!r.servidor||!r.invitado||!r.fecha||!Object.hasOwn(EST,r.estado)))throw Error("Datos no válidos");
      rows.sort((a,b)=>b.fecha-a.fecha||a.id.localeCompare(b.id));grupos=marcarDuplicadas(rows);ready=true;
      mensaje((ok?ok+" ":"")+(rows.length?"Consulta Firestore: "+fmt(new Date())+". Verificá las ejecuciones de Forms para confirmar la sincronización completa.":"No hay solicitudes sincronizadas en Firestore. Verificá el puente de Google Forms antes de interpretar este resultado."));
      renderStats();
    }catch(e){if(live()){ready=false;rows=[];grupos=[];grupoWrap.replaceChildren();grupoResult.textContent="Datos no verificados.";grupoLabel.textContent="";kpis.replaceChildren();progress.replaceChildren();ranking.replaceChildren();tablewrap.replaceChildren();result.textContent="Datos no verificados.";mensaje("No se pudieron verificar los registros. Verificá permisos, sincronización y conexión.",true);}}
    finally{busy=false;if(live()){controls();renderTable();renderGrupos();}}
  }
  for(const e of [buscar,filtro,duplicados,contacto])e.addEventListener(e===buscar?"input":"change",()=>{page=0;renderTable()});
  prev.onclick=()=>{page--;renderTable()};next.onclick=()=>{page++;renderTable()};
  buscarGrupo.addEventListener("input",()=>{grupoPage=0;renderGrupos();});
  filtroGrupo.addEventListener("change",()=>{grupoPage=0;renderGrupos();});
  grupoPrev.onclick=()=>{grupoPage--;renderGrupos();};grupoNext.onclick=()=>{grupoPage++;renderGrupos();};
  exportarGrupo.onclick=()=>{if(ready&&live())downloadGrupos(gruposFiltrados());};
  refrescar.onclick=()=>load();
  exportar.onclick=()=>{if(ready&&live())downloadExcel(filtered());};
  copiar.onclick=async()=>{if(!ready||!live())return;try{await navigator.clipboard.writeText(resumen(rows));mensaje("Resumen sin datos personales copiado.");}catch{mensaje("No se pudo copiar. Usá Imprimir / PDF.",true);}};
  imprimir.onclick=()=>{if(ready&&live())try{printResumen(rows);}catch{mensaje("Habilitá las ventanas emergentes para imprimir.",true);}};
  controls();await load();
}
