export function validar(p){
 if(p?.schemaVersion!==2||!Array.isArray(p.entries)||!p.entries.length||!Array.isArray(p.reports)||new Set(p.entries.map(x=>x.id)).size!==p.entries.length||p.entries.some(x=>!x.id||!['fb','ig','tt','yt'].includes(x.platform)||!/^\d{4}-(0[1-9]|1[012])$/.test(x.period)||!x.metric||!(Number.isFinite(x.value)||Array.isArray(x.value))))throw Error('Revisá el respaldo de Analytics 2.0.')
 return p
}
export async function comprimir(p){
 const b=new Blob([JSON.stringify(validar(p))])
 if(b.size>24000000)throw Error('Respaldo demasiado grande.')
 const bytes=new Uint8Array(await new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer())
 if(bytes.length>950000)throw Error('Supera 950 KB comprimido. Guardá respaldo local antes de salir y ampliá el almacenamiento.')
 return bytes
}
export async function leer(bytes){
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 return validar(await new Response(stream).json())
}
export function insertar(html,p){
 return html.replace('__SNAPSHOT__',()=>JSON.stringify(validar(p)).replaceAll('<','\\u003c'))
}
