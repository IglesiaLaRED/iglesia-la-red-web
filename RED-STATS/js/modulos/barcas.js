// ======================================================
// RED STATS — MÓDULO BARCAS
// Iglesia La RED
// ======================================================

import { db, auth } from "../../firebase.js";

import {
  collection,
  getDocs,
  doc,
  getDoc,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


// ======================================================
// RENDER PRINCIPAL
// ======================================================

export async function renderBarcas(
  contenedor,
  contexto = {}
) {

  if (!contenedor) {
    return;
  }

  contenedor.innerHTML = `
    <section class="space-y-6">

      <div>
        <p class="text-sm font-semibold text-cyan-600">
          Reporte semanal
        </p>

        <h2 class="mt-1 text-3xl font-black text-blue-950">
          🚤 Barcas
        </h2>

        <p class="mt-2 text-sm text-slate-500">
          Registra la asistencia semanal de las Barcas de Iglesia La RED.
        </p>
      </div>


      <div
        class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
      >

        <div
          id="estadoCargaBarcas"
          class="py-10 text-center"
        >

          <div class="text-4xl">
            ⏳
          </div>

          <p class="mt-3 font-bold text-blue-950">
            Cargando Barcas...
          </p>

        </div>

        <div
          id="contenidoBarcas"
          class="hidden"
        ></div>

      </div>

    </section>
  `;


  await cargarCatalogoBarcas(
    contenedor,
    contexto
  );
}


// ======================================================
// CARGAR CATÁLOGO DE BARCAS
// ======================================================

async function cargarCatalogoBarcas(
  contenedor,
  contexto
) {

  const estadoCarga =
    contenedor.querySelector(
      "#estadoCargaBarcas"
    );

  const contenido =
    contenedor.querySelector(
      "#contenidoBarcas"
    );


  try {

    const snapshot =
      await getDocs(
        collection(
          db,
          "barcas"
        )
      );


    const barcas =
      snapshot.docs
        .map(
          (documento) => ({
            ...documento.data(),
            id: documento.id
          })
        )
        .filter(
          (barca) =>
            barca.nombre
        )
        .sort(
          (a, b) =>
            String(a.nombre)
              .localeCompare(
                String(b.nombre),
                "es",
                {
                  sensitivity: "base"
                }
              )
        );


    mostrarFormularioBarcas(
      contenido,
      barcas,
      contexto
    );


    estadoCarga?.classList.add(
      "hidden"
    );

    contenido?.classList.remove(
      "hidden"
    );


  } catch (error) {

    console.error(
      "RED Stats | Error al cargar Barcas:",
      error
    );


    if (estadoCarga) {

      estadoCarga.innerHTML = `
        <div class="text-4xl">
          ⚠️
        </div>

        <p class="mt-3 font-bold text-red-700">
          No fue posible cargar las Barcas.
        </p>

        <p class="mt-2 text-sm text-slate-500">
          Revisa la consola para obtener más información.
        </p>
      `;

    }

  }
}


// ======================================================
// FORMULARIO
// ======================================================

function mostrarFormularioBarcas(
  contenedor,
  barcas,
  contexto
) {

  if (!contenedor) {
    return;
  }


const opciones =
  barcas
    .map(
      (barca) => {

        const anfitrion =
          String(
            barca.anfitrion || ""
          ).trim();

        return `
          <option value="${escapeB(barca.id)}">
            ${escapeB(barca.nombre)}${estadoCatalogo(barca)==="inactiva"?" (inactiva)":""}${
              anfitrion
                ? ` — ${escapeB(anfitrion)}`
                : ""
            }
          </option>
        `;

      }
    )
    .join("");


  contenedor.innerHTML = `

    <div class="space-y-6">

      ${interfazBarcas}

      <div>

        <label
          class="text-sm font-bold text-blue-950"
        >
          🚤 Seleccionar Barca
        </label>

        <select
          id="selectorBarca"
          class="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-cyan-500"
        >

          <option value="">
            Selecciona una Barca
          </option>

          ${opciones}

        </select>

      </div>


      <!-- INFORMACIÓN DE LA BARCA -->

      <div
        id="informacionBarca"
        class="hidden rounded-2xl border border-blue-100 bg-blue-50 p-5"
      ></div>


      <!-- FECHA -->

      <div>

        <label
          class="text-sm font-bold text-blue-950"
        >
          📅 Fecha de reunión
        </label>

        <input
          id="fechaBarca"
          type="date"
          class="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-cyan-500"
        >

      </div>


      <label class="block font-bold">Modalidad de asistencia
<select id="tipoB"><option value="detallada">Detallada · sumar categorías</option><option value="total">Solo total</option><option value="parcial">Parcial · dejar vacíos los datos desconocidos</option></select></label>
<input id="cifraB" hidden type="number" min="0" placeholder="Total informado" aria-label="Total informado">

      <div>

        <p
          class="text-xs font-black uppercase tracking-wider text-cyan-600"
        >
          Asistencia
        </p>


        <div
          class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-6"
        >

          ${crearCampoNumero(
            "ninosBarca",
            "👶 Niños"
          )}

          ${crearCampoNumero(
            "jovenesBarca",
            "👦 Jóvenes"
          )}

          ${crearCampoNumero(
            "mujeresBarca",
            "👩 Mujeres"
          )}

          ${crearCampoNumero(
            "hombresBarca",
            "👨 Hombres"
          )}

          ${crearCampoNumero(
            "servidoresBarca",
            "👏 Servidores"
          )}
        
          ${crearCampoNumero(
            "primeraVezBarca",
            "✨ Primera Vez"
          )}

        </div>

      </div>


      <!-- TOTAL -->

      <div
        class="rounded-2xl bg-blue-950 p-6 text-center text-white"
      >

        <p class="text-sm font-semibold text-blue-200">
          Total asistencia
        </p>

        <p
          id="totalBarca"
          class="mt-1 text-5xl font-black"
        >
          0
        </p>

      </div>


      <!-- GUARDAR -->

      <button
        id="btnGuardarBarca"
        type="button"
        class="w-full rounded-2xl bg-cyan-600 px-5 py-4 font-black text-white shadow-sm transition hover:bg-cyan-700"
      >
        💾 Guardar reporte
      </button>


      <p
        id="estadoBarca"
        class="text-center text-sm font-semibold text-slate-500"
      ></p>
<!-- ==================================================
     PANEL SEMANAL DE BARCAS
=================================================== -->

<section
  id="panelSemanalBarcas"
  class="mt-8 border-t border-slate-200 pt-8"
>
  <div class="py-8 text-center">

    <div class="text-4xl">
      ⏳
    </div>

    <p class="mt-3 font-bold text-blue-950">
      Cargando estado semanal de las Barcas...
    </p>

  </div>
</section>

    </div>
  `;


montarCatalogo(contenedor,barcas,contexto);
activarImportacion(contenedor,barcas);
configurarModos(contenedor);
conectarEventosBarcas(
  contenedor,
  barcas,
  contexto
);

cargarPanelSemanalBarcas(
  contenedor,
  barcas
);
}


// ======================================================
// CREAR CAMPO NUMÉRICO
// ======================================================

function crearCampoNumero(
  id,
  etiqueta
) {

  return `
    <div>

      <label
        for="${id}"
        class="text-sm font-semibold text-slate-600"
      >
        ${etiqueta}
      </label>

      <input
        id="${id}"
        type="number"
        min="0"
        step="1"
        value="0"
        class="campoBarca mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg font-bold text-blue-950 outline-none transition focus:border-cyan-500"
      >

    </div>
  `;
}


// ======================================================
// EVENTOS
// ======================================================

function conectarEventosBarcas(
  contenedor,
  barcas,
  contexto
) {

  const selector =
    contenedor.querySelector(
      "#selectorBarca"
    );

  const informacion =
    contenedor.querySelector(
      "#informacionBarca"
    );


  selector?.addEventListener(
    "change",
    () => {

      const barca =
        barcas.find(
          (item) =>
            item.id === selector.value
        );


      if (!barca) {

        informacion.classList.add(
          "hidden"
        );

        informacion.innerHTML = "";

        return;
      }


      informacion.innerHTML = `

        <p class="font-black text-blue-950">
          ${escapeB(barca.nombre || "")}
        </p>

        <div
          class="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-3"
        >

          <p>
            🏠 <strong>Anfitrión:</strong>
            ${escapeB(barca.anfitrion || "No registrado")}
          </p>

          <p>
            📍 <strong>Zona:</strong>
            ${escapeB(barca.zona || "No registrada")}
          </p>

          <p>
            🕐 <strong>Horario:</strong>
            ${escapeB(barca.horario || "No registrado")}
          </p>

        </div>
      `;


      informacion.classList.remove(
        "hidden"
      );

    }
  );


  contenedor
    .querySelectorAll(
      ".campoBarca"
    )
    .forEach(
      (campo) => {

        campo.addEventListener(
          "input",
          () =>
            calcularTotalBarca(
              contenedor
            )
        );

      }
    );


  const btnGuardar =
    contenedor.querySelector(
      "#btnGuardarBarca"
    );


  btnGuardar?.addEventListener(
  "click",
  async () => {

    await guardarReporteBarca(
      contenedor,
      barcas
    );

  }
);
}

// ======================================================
// GUARDAR REPORTE DE BARCA
// ======================================================


function configurarModos(c){
  const modo=c.querySelector("#tipoB"),cantidad=c.querySelector("#cifraB");
  modo.onchange=()=>{
    cantidad.hidden=modo.value==="detallada";
    cantidad.value="";
    c.querySelectorAll(".campoBarca").forEach(el=>{
      el.value=modo.value==="detallada"?"0":"";
      el.disabled=modo.value==="total";
    });
    calcularTotalBarca(c);
  };
  cantidad.oninput=()=>calcularTotalBarca(c);
}
function calcularTotalBarca(c){
  const n=c.querySelector("#cifraB");
  const suma=[...c.querySelectorAll(".campoBarca")].reduce((a,x)=>a+Number(x.value||0),0);
  c.querySelector("#totalBarca").textContent=n.hidden?suma:n.value||"—";
}
async function guardarReporteBarca(c,barcas){
  const q=k=>c.querySelector("#"+k),btn=q("btnGuardarBarca"),estado=q("estadoBarca");
  btn.disabled=true;
  try{
    const modo=q("tipoB").value,b=barcas.find(x=>x.id===q("selectorBarca").value),fecha=q("fechaBarca").value;
    const v=Object.fromEntries(claves.slice(0,6).map(k=>[k,q(k+"Barca").value]));
    const total=q("cifraB").value;
    if(modo!=="detallada"&&!total)throw Error("Ingresá el total informado.");
    if(modo==="detallada"&&Object.values(v).includes(""))throw Error("Completá las categorías o elegí la modalidad parcial.");
    if(c.querySelector(".campoBarca:invalid, #cifraB:invalid"))throw Error("Revisá las cantidades.");
    const d=documentoBarca(b,fecha,validarAsistencia(v,total),"manual");
    const snap=await getDoc(doc(db,"reportesBarcas",fecha+"_"+b.id));
    const previo=snap.exists()?snap.data():null;
    const aviso=previo?"Reemplazarás el desglose anterior de "+previo.total+" asistentes. ":"";
    if(!confirm(aviso+"¿Guardar "+d.total+" asistentes en "+b.nombre+" el "+fecha+"?"))return;
    await escribirBarcas([d],previo);
    estado.textContent=previo?"Reporte actualizado correctamente.":"Reporte guardado correctamente.";
    c.abrirSemana?.();await cargarPanelSemanalBarcas(c,barcas,new Date(fecha+"T12:00:00"));
  }catch(e){estado.textContent=e.message;alert(e.message);}
  finally{btn.disabled=false;}
}

async function cargarPanelSemanalBarcas(
  contenedor,
  barcas,
  fechaReferencia = new Date()
) {

  const panel =
    contenedor.querySelector(
      "#panelSemanalBarcas"
    );

  if (!panel) {
    return;
  }


  try {

    // --------------------------------------------------
    // CALCULAR SEMANA ACTUAL
    // Lunes a domingo
    // --------------------------------------------------

    const hoy =
    new Date(
      fechaReferencia
    );

    const diaSemana =
      hoy.getDay();

    const diferenciaLunes =
      diaSemana === 0
        ? -6
        : 1 - diaSemana;

    const lunes =
      new Date(hoy);

    lunes.setDate(
      hoy.getDate() +
      diferenciaLunes
    );

    lunes.setHours(
      0,
      0,
      0,
      0
    );


    const domingo =
      new Date(lunes);

    domingo.setDate(
      lunes.getDate() + 6
    );


    const convertirFecha =
      (fecha) => {

        const anio =
          fecha.getFullYear();

        const mes =
          String(
            fecha.getMonth() + 1
          ).padStart(
            2,
            "0"
          );

        const dia =
          String(
            fecha.getDate()
          ).padStart(
            2,
            "0"
          );

        return `${anio}-${mes}-${dia}`;

      };


    const fechaInicio =
      convertirFecha(
        lunes
      );

    const fechaFin =
      convertirFecha(
        domingo
      );


    // --------------------------------------------------
    // CONTROL DE NAVEGACIÓN SEMANAL
    // --------------------------------------------------

    const fechaSemanaActual =
      new Date(lunes);


    const semanaAnterior =
      new Date(
        fechaSemanaActual
      );

    semanaAnterior.setDate(
      semanaAnterior.getDate() - 7
    );


    const semanaSiguiente =
      new Date(
        fechaSemanaActual
      );

    semanaSiguiente.setDate(
      semanaSiguiente.getDate() + 7
    );


    const hoyReal =
      new Date();

    hoyReal.setHours(
      0,
      0,
      0,
      0
    );


    const puedeAvanzar =
      semanaSiguiente <= hoyReal;
    
    // --------------------------------------------------
    // LEER REPORTES DE BARCAS
    // --------------------------------------------------

    const snapshot =
      await getDocs(
        collection(
          db,
          "reportesBarcas"
        )
      );


    const reportesSemana =
      snapshot.docs
        .map(
          (documento) => ({
            id:
              documento.id,

            ...documento.data()
          })
        )
        .filter(
          (reporte) =>
            reporte.estado ===
              "completado" &&
            reporte.fecha >=
              fechaInicio &&
            reporte.fecha <=
              fechaFin
        );


    // --------------------------------------------------
    // BARCAS QUE YA REPORTARON
    // --------------------------------------------------

    const idsReportados =
      new Set(
        reportesSemana
          .map(
            (reporte) =>
              reporte.barcaId
          )
          .filter(Boolean)
      );


    // Reportes reales se conservan incluso para reuniones opcionales.
    const corteStats=fechaFin<hoySV()?fechaFin:hoySV();
    const incluidas=barcas.filter(b=>idsReportados.has(b.id)||estadoCatalogo(b,corteStats)==="activa");
    const barcasReportadas =
      incluidas.filter(
        (barca) =>
          idsReportados.has(
            barca.id
          )
      );


    const barcasPendientes =
      incluidas.filter(
        (barca) =>
          !idsReportados.has(
            barca.id
          )
      );


    // --------------------------------------------------
    // TOTALES
    // --------------------------------------------------

    const totalAsistencia =
      reportesSemana.reduce(
        (acumulado, reporte) =>
          acumulado +
          Number(
            reporte.total || 0
          ),
        0
      );

    const totalNinos =
      reportesSemana.reduce(
        (acumulado, reporte) =>
          acumulado +
          Number(
            reporte.ninos || 0
          ),
        0
      );
    
    
    const totalJovenes =
      reportesSemana.reduce(
        (acumulado, reporte) =>
          acumulado +
          Number(
            reporte.jovenes || 0
          ),
        0
      );
    
    
    const totalMujeres =
      reportesSemana.reduce(
        (acumulado, reporte) =>
          acumulado +
          Number(
            reporte.mujeres || 0
          ),
        0
      );
    
    
    const totalHombres =
      reportesSemana.reduce(
        (acumulado, reporte) =>
          acumulado +
          Number(
            reporte.hombres || 0
          ),
        0
      );
        
      const totalServidores =
      reportesSemana.reduce(
        (acumulado, reporte) =>
          acumulado +
          Number(
            reporte.servidores || 0
          ),
        0
      );
    
    const totalPrimeraVez =
      reportesSemana.reduce(
        (acumulado, reporte) =>
          acumulado +
          Number(
            reporte.primeraVez || 0
          ),
        0
      );


    const totalBarcas =
      incluidas.length;


    const totalReportadas =
      barcasReportadas.length;


    const totalPendientes =
      barcasPendientes.length;

  // --------------------------------------------------
  // PROMEDIO DE ASISTENCIA
  // --------------------------------------------------
  
  const promedioAsistencia =
    totalReportadas > 0
      ? Math.round(
          totalAsistencia /
          totalReportadas
        )
      : 0;


    // --------------------------------------------------
    // BARCA CON MAYOR ASISTENCIA
    // --------------------------------------------------
    
    const reporteMayorAsistencia =
      reportesSemana.reduce(
        (mayor, reporte) => {
    
          if (
            !mayor ||
            Number(reporte.total || 0) >
              Number(mayor.total || 0)
          ) {
            return reporte;
          }
    
          return mayor;
    
        },
        null
      );
    
    
    const nombreBarcaMayor =
      reporteMayorAsistencia?.barca ||
      "Sin datos";
    
    
    const asistenciaBarcaMayor =
      Number(
        reporteMayorAsistencia?.total || 0
      );

    const porcentaje =
      totalBarcas > 0
        ? Math.round(
            (
              totalReportadas /
              totalBarcas
            ) * 100
          )
        : 0;


    // --------------------------------------------------
    // FECHA HUMANA
    // --------------------------------------------------

    const fechaHumana =
      (fechaTexto) => {

        const fecha =
          new Date(
            `${fechaTexto}T12:00:00`
          );

        return fecha.toLocaleDateString(
          "es-SV",
          {
            day:
              "numeric",

            month:
              "long"
          }
        );

      };


    // --------------------------------------------------
    // LISTA REPORTADAS
    // --------------------------------------------------

    const htmlReportadas =
      barcasReportadas.length
        ? barcasReportadas
            .map(
              (barca) => `
                <div
                  class="rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-800"
                >
                  ✅ ${escapeB(barca.nombre)}
                </div>
              `
            )
            .join("")
        : `
            <p
              class="text-sm text-slate-500"
            >
              Todavía no se han recibido reportes esta semana.
            </p>
          `;


    // --------------------------------------------------
    // LISTA PENDIENTES
    // --------------------------------------------------

    const htmlPendientes =
      barcasPendientes.length
        ? barcasPendientes
            .map(
              (barca) => `
                <div
                  class="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800"
                >
                  ⏳ ${escapeB(barca.nombre)}
                </div>
              `
            )
            .join("")
        : `
            <div
              class="rounded-xl bg-green-50 px-4 py-3 font-bold text-green-800"
            >
              🎯 Todas las Barcas reportaron.
            </div>
          `;


    // --------------------------------------------------
    // RENDIMIENTO POR BARCA
    // --------------------------------------------------

    const reportesOrdenados =
      [...reportesSemana]
        .sort(
          (a, b) =>
            Number(b.total || 0) -
            Number(a.total || 0)
        );


    const htmlRendimientoBarcas =
      reportesOrdenados.length
        ? reportesOrdenados
            .map(
              (reporte, indice) => `

                <tr
                  class="border-b border-slate-100 last:border-0"
                >

                  <td
                    class="px-4 py-4 font-bold text-blue-950"
                  >
                    <span
                      class="mr-2 text-slate-400"
                    >
                      ${indice + 1}.
                    </span>

                    ${escapeB(reporte.barca || "Sin nombre")}
                  </td>


                  <td
                    class="px-4 py-4 text-center font-black text-blue-950"
                  >
                    ${Number(reporte.total || 0)}
                  </td>


                  <td
                    class="px-4 py-4 text-center font-bold text-violet-700"
                  >
                    ${reporte.servidores ?? "—"}
                  </td>


                  <td
                    class="px-4 py-4 text-center font-bold text-cyan-700"
                  >
                    ${reporte.primeraVez ?? "—"}
                  </td>

                </tr>

              `
            )
            .join("")
        : `

            <tr>

              <td
                colspan="4"
                class="px-4 py-8 text-center text-sm text-slate-500"
              >
                Todavía no hay reportes de Barcas esta semana.
              </td>

            </tr>

          `;
    
    // --------------------------------------------------
    // RENDER
    // --------------------------------------------------

    const parciales=reportesSemana.filter(r=>claves.slice(0,6).some(k=>r[k]==null));
    const adultos=reportesSemana.reduce((s,r)=>s+Number(r.adultos||0),0);
    const faltantes=reportesSemana.reduce((s,r)=>s+Number(r.sinDesglose||0),0);
    panel.innerHTML = `
      ${parciales.length?`<p class="p-4 bg-amber-50 text-amber-700">${parciales.length} reportes con datos parciales. Las categorías muestran solo cifras conocidas. El total incluye ${adultos} adultos sin clasificar y ${faltantes} asistencias sin desglose registrado. El guion indica dato desconocido.</p>`:""}
      <div>

        <p
          class="text-sm font-semibold text-cyan-600"
        >
          Centro de Control
        </p>

        <h3
          class="mt-1 text-2xl font-black text-blue-950"
        >
          🚤 Estado semanal de Barcas
        </h3>

        <p
          class="mt-2 text-sm text-slate-500"
        >
          Semana del
          ${fechaHumana(fechaInicio)}
          al
          ${fechaHumana(fechaFin)}
        </p>

      </div>

      <!-- NAVEGADOR SEMANAL -->

      <div
        class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >

        <button
          id="btnSemanaAnteriorBarcas"
          type="button"
          class="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-blue-950 transition hover:bg-slate-50"
        >
          ← Semana anterior
        </button>


        <button
          id="btnSemanaActualBarcas"
          type="button"
          class="rounded-xl bg-blue-950 px-4 py-3 text-sm font-black text-white transition hover:bg-blue-900"
        >
          📅 Semana actual
        </button>


        <button
          id="btnSemanaSiguienteBarcas"
          type="button"
          ${puedeAvanzar ? "" : "disabled"}
          class="
            rounded-xl border px-4 py-3 text-sm font-black transition
            ${
              puedeAvanzar
                ? "border-slate-200 bg-white text-blue-950 hover:bg-slate-50"
                : "cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400"
            }
          "
        >
          Semana siguiente →
        </button>

      </div>

      <!-- INDICADORES -->

      <div
        class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >

        <article
          class="rounded-2xl border border-green-200 bg-green-50 p-5"
        >

          <p
            class="text-sm font-semibold text-green-700"
          >
            ✅ Barcas reportadas
          </p>

          <p
            class="mt-2 text-3xl font-black text-green-800"
          >
            ${totalReportadas} / ${totalBarcas}
          </p>

          <p
            class="mt-1 text-xs font-semibold text-green-700"
          >
            ${porcentaje}% de cumplimiento
          </p>

        </article>


        <article
          class="rounded-2xl border border-amber-200 bg-amber-50 p-5"
        >

          <p
            class="text-sm font-semibold text-amber-700"
          >
            ⏳ Pendientes
          </p>

          <p
            class="mt-2 text-3xl font-black text-amber-800"
          >
            ${totalPendientes}
          </p>

        </article>


        <article
          class="rounded-2xl border border-blue-200 bg-blue-50 p-5"
        >

          <p
            class="text-sm font-semibold text-blue-700"
          >
            👥 Asistencia
          </p>

          <p
            class="mt-2 text-3xl font-black text-blue-950"
          >
            ${totalAsistencia}
          </p>

        </article>


          <article
          class="rounded-2xl border border-violet-200 bg-violet-50 p-5"
          >

          <p
          class="text-sm font-semibold text-violet-700"
          >
          👏 Servidores
          </p>

          <p
          class="mt-2 text-3xl font-black text-violet-800"
          >
          ${reportesSemana.length && reportesSemana.every(r=>r.servidores==null)?"—":totalServidores}
          </p>

        </article>

        <article
          class="rounded-2xl border border-cyan-200 bg-cyan-50 p-5"
        >

          <p
            class="text-sm font-semibold text-cyan-700"
          >
            ✨ Primera Vez
          </p>

          <p
            class="mt-2 text-3xl font-black text-cyan-800"
          >
            ${reportesSemana.length && reportesSemana.every(r=>r.primeraVez==null)?"—":totalPrimeraVez}
          </p>

        </article>

      </div>


      <!-- LISTADOS -->

      <div
        class="mt-7 grid gap-6 lg:grid-cols-2"
      >

        <section
          class="rounded-2xl border border-slate-200 bg-white p-5"
        >

          <h4
            class="font-black text-blue-950"
          >
            ✅ Ya reportaron
          </h4>

          <div
            class="mt-4 space-y-2"
          >
            ${htmlReportadas}
          </div>

        </section>


        <section
          class="rounded-2xl border border-slate-200 bg-white p-5"
        >

          <h4
            class="font-black text-blue-950"
          >
            ⏳ Pendientes
          </h4>

          <div
            class="mt-4 space-y-2"
          >
            ${htmlPendientes}
          </div>

        </section>

      </div>


      <!-- RESUMEN SEMANAL -->

      <section
        class="mt-8 rounded-3xl border border-blue-100 bg-blue-50 p-6"
      >

        <div>

          <p
            class="text-sm font-semibold text-cyan-600"
          >
            Análisis semanal
          </p>

          <h4
            class="mt-1 text-xl font-black text-blue-950"
          >
            📊 Resumen semanal de Barcas
          </h4>

        </div>


        <!-- DISTRIBUCIÓN -->

        <div
          class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >

          <article
            class="rounded-2xl bg-white p-4 text-center shadow-sm"
          >
            <p class="text-sm font-semibold text-slate-500">
              👶 Niños
            </p>

            <p class="mt-1 text-2xl font-black text-blue-950">
              ${reportesSemana.length && reportesSemana.every(r=>r.ninos==null)?"—":totalNinos}
            </p>
          </article>


          <article
            class="rounded-2xl bg-white p-4 text-center shadow-sm"
          >
            <p class="text-sm font-semibold text-slate-500">
              👦 Jóvenes
            </p>

            <p class="mt-1 text-2xl font-black text-blue-950">
              ${reportesSemana.length && reportesSemana.every(r=>r.jovenes==null)?"—":totalJovenes}
            </p>
          </article>


          <article
            class="rounded-2xl bg-white p-4 text-center shadow-sm"
          >
            <p class="text-sm font-semibold text-slate-500">
              👩 Mujeres
            </p>

            <p class="mt-1 text-2xl font-black text-blue-950">
              ${reportesSemana.length && reportesSemana.every(r=>r.mujeres==null)?"—":totalMujeres}
            </p>
          </article>


          <article
            class="rounded-2xl bg-white p-4 text-center shadow-sm"
          >
            <p class="text-sm font-semibold text-slate-500">
              👨 Hombres
            </p>

            <p class="mt-1 text-2xl font-black text-blue-950">
              ${reportesSemana.length && reportesSemana.every(r=>r.hombres==null)?"—":totalHombres}
            </p>
          </article>

        </div>


        <!-- INDICADORES -->

        <div
          class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >

          <article
            class="rounded-2xl bg-white p-4"
          >
            <p class="text-sm font-semibold text-slate-500">
              👏 Servidores
            </p>

            <p class="mt-1 text-2xl font-black text-violet-700">
              ${reportesSemana.length && reportesSemana.every(r=>r.servidores==null)?"—":totalServidores}
            </p>
          </article>


          <article
            class="rounded-2xl bg-white p-4"
          >
            <p class="text-sm font-semibold text-slate-500">
              ✨ Primera Vez
            </p>

            <p class="mt-1 text-2xl font-black text-cyan-700">
              ${reportesSemana.length && reportesSemana.every(r=>r.primeraVez==null)?"—":totalPrimeraVez}
            </p>
          </article>


          <article
            class="rounded-2xl bg-white p-4"
          >
            <p class="text-sm font-semibold text-slate-500">
              📊 Promedio por Barca
            </p>

            <p class="mt-1 text-2xl font-black text-blue-950">
              ${promedioAsistencia}
            </p>
          </article>


          <article
            class="rounded-2xl bg-white p-4"
          >
            <p class="text-sm font-semibold text-slate-500">
              🏆 Mayor asistencia
            </p>

            <p class="mt-1 font-black text-blue-950">
              ${escapeB(nombreBarcaMayor)}
            </p>

            <p class="text-sm font-semibold text-slate-500">
              ${asistenciaBarcaMayor} asistentes
            </p>
          </article>

        </div>

      </section>

      <!-- RENDIMIENTO POR BARCA -->

      <section
        class="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white"
      >

        <div
          class="border-b border-slate-200 px-6 py-5"
        >

          <p
            class="text-sm font-semibold text-cyan-600"
          >
            Detalle semanal
          </p>

          <h4
            class="mt-1 text-xl font-black text-blue-950"
          >
            ⛵ Rendimiento por Barca
          </h4>

          <p
            class="mt-1 text-sm text-slate-500"
          >
            Ordenado de mayor a menor asistencia.
          </p>

        </div>


        <div class="overflow-x-auto">

          <table
            class="w-full min-w-[600px]"
          >

            <thead
              class="bg-slate-50"
            >

              <tr>

                <th
                  class="px-4 py-3 text-left text-xs font-black uppercase tracking-wider text-slate-500"
                >
                  Barca
                </th>

                <th
                  class="px-4 py-3 text-center text-xs font-black uppercase tracking-wider text-slate-500"
                >
                  Asistencia
                </th>

                <th
                  class="px-4 py-3 text-center text-xs font-black uppercase tracking-wider text-slate-500"
                >
                  Servidores
                </th>

                <th
                  class="px-4 py-3 text-center text-xs font-black uppercase tracking-wider text-slate-500"
                >
                  Primera Vez
                </th>

              </tr>

            </thead>


            <tbody>

              ${htmlRendimientoBarcas}

            </tbody>

          </table>

        </div>

      </section>

    `;


    console.log(
      "RED Stats | Panel semanal de Barcas:",
      {
        fechaInicio,
        fechaFin,
        totalBarcas,
        reportadas:
          totalReportadas,
        pendientes:
          totalPendientes,
        asistencia:
          totalAsistencia,
        primeraVez:
          totalPrimeraVez
      }
    );

      // --------------------------------------------------
    // EVENTOS DEL NAVEGADOR SEMANAL
    // --------------------------------------------------

    const btnSemanaAnterior =
      panel.querySelector(
        "#btnSemanaAnteriorBarcas"
      );

    const btnSemanaActual =
      panel.querySelector(
        "#btnSemanaActualBarcas"
      );

    const btnSemanaSiguiente =
      panel.querySelector(
        "#btnSemanaSiguienteBarcas"
      );


    btnSemanaAnterior?.addEventListener(
      "click",
      () => {

        cargarPanelSemanalBarcas(
          contenedor,
          barcas,
          semanaAnterior
        );

      }
    );


    btnSemanaActual?.addEventListener(
      "click",
      () => {

        cargarPanelSemanalBarcas(
          contenedor,
          barcas,
          new Date()
        );

      }
    );


    btnSemanaSiguiente?.addEventListener(
      "click",
      () => {

        if (!puedeAvanzar) {
          return;
        }

        cargarPanelSemanalBarcas(
          contenedor,
          barcas,
          semanaSiguiente
        );

      }
    );  

  } catch (error) {

    console.error(
      "RED Stats | Error al cargar panel semanal de Barcas:",
      error
    );


    panel.innerHTML = `

      <div
        class="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
      >

        <p
          class="font-bold text-red-700"
        >
          ⚠️ No fue posible cargar el panel semanal.
        </p>

      </div>
    `;

  }

}

// ======================================================
// CALCULAR TOTAL
// ======================================================


const categorias = {ninos:"Niños",jovenes:"Jóvenes",mujeres:"Mujeres",hombres:"Hombres",servidores:"Servidores",primeraVez:"Primera vez",adultos:"Adultos sin desglosar"};
const claves = Object.keys(categorias);
const normal = v=>String(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim();
const limpio = v=>normal(v).replace(/^(?:asistencia\s+(?:de\s+)?(?:la\s+)?)?barca\s+/,"").replace(/^res\.?\s+sta\.?\s+/,"residencial santa ").replace(/\s+$/,"");
const escapeB = v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const hoySV=()=>new Date(Date.now()-21600000).toISOString().slice(0,10);
function validarAsistencia(valores,total){
  const info={};
  for(const k of [...claves,"total"]){
    const v=k==="total"?total:valores[k];
    if(v!=null && v!=="" && (!/^\d+$/.test(String(v)) || !Number.isSafeInteger(Number(v)))) throw Error("Usá cantidades enteras de cero en adelante.");
    info[k]=v==null||v===""?null:Number(v);
  }
  const presentes=claves.filter(k=>info[k]!=null);
  const suma=presentes.reduce((a,k)=>a+info[k],0);
  if(info.total==null){
    if(!presentes.length) throw Error("Falta la asistencia.");
    info.total=suma;
  }
  info.sinDesglose=info.total-suma;
  info.modalidad=!presentes.length?"total":claves.slice(0,6).every(k=>info[k]!=null)&&!info.adultos?"detallada":"parcial";
  if(suma>info.total || (info.modalidad==="detallada" && suma!==info.total)) throw Error("El desglose no coincide con el total. Revisá las cifras.");
  return info;
}
function leerMensajes(texto,barcas){
  const filas=[],omitidas=[];
  const campos={ninos:"ninos",ninas:"ninos",jovenes:"jovenes",mujeres:"mujeres",hombres:"hombres",adultos:"adultos",servidores:"servidores","primera vez":"primeraVez","1ra vez":"primeraVez",total:"total"};
  let actual;
  for(const linea of texto.split(/\r?\n/)){
    const s=linea.replace(/[\u200e\u200f*~_]/g,"").replace(/^\[[^\]]+\]\s*[^:]+:\s*/,"").replace(/^\d{1,2}:\d\d[^,]*,\s*[\d/]+\s*-\s*[^:]+:\s*/i,"").replace(/\s+\d{1,2}:\d\d\s*[ap]\.?\s*m\.?$/i,"").trim();
    if(!s||normal(s)==="reenviado")continue;
    let m=normal(s).match(/^(ninos|ninas|jovenes|mujeres|hombres|servidores|adultos|primera vez|1ra vez|total)\s*[:=]?\s*(\d+)$/);
    if(m){
      const k=campos[m[1]];
      if(actual && actual[k]==null){
        actual[k]=Number(m[2]); actual.origen+=" · "+s;
        if(k==="total")actual=null;
      }else{omitidas.push(s);actual=null;}
      continue;
    }
    actual=null;
    const nombre=s.replace(/^(?:asistencia\s+(?:de\s+)?(?:la\s+)?)?barca\s+/i,"").trim();
    const conFecha=nombre.match(/^(.+?)\s+(\d{1,2}\s+(?:de\s+)?[a-záéíóú]+(?:\s+(?:de\s+)?\d{4})?|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)$/i);
    const par=!conFecha && nombre.match(/^(.+?)[\s:=]+(\d+)$/);
    const base=(conFecha?.[1]||par?.[1]||nombre).trim();
    const exactos=barcas.filter(b=>reconoce(b,base));
    const ambiguo=par&&barcas.some(b=>reconoce(b,nombre));
    if(!/^(?:asistencia\s+(?:de\s+)?(?:la\s+)?)?barca\s+/i.test(s)&&!exactos.length&&!(par&&/^[\p{L}][\p{L} .\-]{1,55}$/u.test(base))){
      omitidas.push(s);continue;
    }
    actual={origen:s,id:exactos.length===1&&!ambiguo?exactos[0].id:"",fechaTexto:conFecha?.[2]||""};
    filas.push(actual);
    if(par&&!ambiguo){actual.total=Number(par[2]);actual=null;}
  }
  return {filas,omitidas};
}
function documentoBarca(b,fecha,info,origen){
  if(!b||!fecha||fecha>hoySV())throw Error("Revisá la Barca y la fecha de reunión.");
  if(estadoCatalogo(b,fecha)==="inactiva")throw Error("Esta Barca estaba inactiva en la fecha seleccionada.");
  return {tipo:"barca",barcaId:b.id,barca:b.nombre,anfitrion:b.anfitrion||"",zona:b.zona||"",horario:b.horario||"",fecha,estado:"completado",origen,...info};
}
async function escribirBarcas(datos,previo=null){
  const user=auth.currentUser;
  if(!user)throw Error("Iniciá sesión.");
  if(!datos.length||datos.length>30)throw Error("Seleccioná entre 1 y 30 reuniones.");
  const actor={uid:user.uid,email:(user.email||"").toLowerCase().trim()};
  const ids=datos.map(d=>d.fecha+"_"+d.barcaId);
  if(new Set(ids).size!==ids.length)throw Error("Hay dos filas para la misma Barca y fecha.");
  const refs=ids.map(id=>doc(db,"reportesBarcas",id));
  await runTransaction(db,async tx=>{
    for(const [i,ref] of refs.entries()){
      const snap=await tx.get(ref);
      if(snap.exists() && !previo)throw Error("Ya existe "+datos[i].barca+" del "+datos[i].fecha+". Desmarcá esa fila. No se guardó el lote.");
      if(previo && (!snap.exists()||JSON.stringify(snap.data())!==JSON.stringify(previo)))throw Error("El registro cambió. Volvé a revisarlo.");
    }
    datos.forEach((d,i)=>tx.set(refs[i],previo?{...d,actualizadoPor:actor,actualizadoEn:serverTimestamp()}:{...d,enviadoPor:actor,enviadoEn:serverTimestamp()},{merge:true}));
  });
}
const ejemploBarcas=`Barca Las Brisas 02 diciembre
Mujeres 2
Hombres 3
Total 5
Barca Santa Elena
Hombres 2
Mujeres 4
Jóvenes 4
Total 10
Santa Lucía norte 9
Bosques de La Paz 6
Belén 25
Res Sta Lucía 4
San Rafael 12
Asistencia barca bosques de La Paz jóvenes
Niñas:2
Jóvenes 5
Adultos 4
Total 11
Zacamil 8
Sierra morena 6
Ciudad Credisa 14`;
const interfazBarcas=`<details id="importarWA" class="rounded-2xl border border-cyan-200 p-4 bg-cyan-50">
<style>
#importarWA input:not([type=checkbox]),#importarWA select,#importarWA textarea,#tipoB,#cifraB{background:white;border:1px solid #bacbdc;border-radius:10px;padding:9px;width:100%;min-width:0}
#importarWA button{color:white;background:#173569;padding:10px 14px;border-radius:10px;margin:6px 4px 6px 0;font-weight:700}
#importarWA button:disabled{opacity:.5}
#importarWA label{font-size:13px;font-weight:600}
#importarWA article{background:white;border:1px solid #dbeafe;border-radius:14px;padding:14px;margin:10px 0;overflow-wrap:anywhere}
#importarWA .grillaB{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:8px}
</style>
<summary class="font-black text-blue-950 cursor-pointer">Importar desde WhatsApp</summary>
<p class="my-3 text-sm">Pegá un nombre y su total por línea o el nombre seguido de las categorías en líneas separadas. Revisá cada fila. El texto se procesa aquí y no se guarda en Firestore.</p>
<textarea rows="6" aria-label="Mensajes de asistencia" placeholder="Belén 25"></textarea>
<button type="button" id="analizarB">Analizar texto</button><button type="button" id="pruebaB">Probar ejemplo sin guardar</button>
<div id="vistaB"></div></details>`;
function activarImportacion(c,barcas){
  const root=c.querySelector("#importarWA"), q=k=>root.querySelector(k),vista=q("#vistaB"),texto=q("textarea");
  texto.oninput=()=>{vista.oninput=null;vista.replaceChildren();};
  q("#analizarB").onclick=()=>analizar(false);
  q("#pruebaB").onclick=()=>analizar(true);
  function analizar(demo){
    const {filas,omitidas}=leerMensajes(demo?ejemploBarcas:texto.value,barcas);
    if(filas.length>100){alert("Dividí el texto en bloques de hasta 100 filas.");return;}
    vista.innerHTML=`<p class="font-bold">${demo?"PRUEBA · Guardado desactivado · ":""}${filas.length} filas detectadas · <span id="balanceB"></span></p>
    <p class="text-sm">Los campos en blanco son desconocidos. Si dejás el total vacío se sumarán las categorías. Adultos se registra por separado.</p>
    ${omitidas.length?`<details open><summary>Revisá ${omitidas.length} líneas sin importar</summary><pre style="white-space:pre-wrap">${escapeB(omitidas.join("\n"))}</pre></details>`:""}
    <label>Fecha para filas sin fecha explícita<input type="date" max="${hoySV()}" id="comunB"></label><button type="button" id="aplicarB">Completar fechas vacías</button>
    ${filas.map((r,i)=>`<article><label><input type="checkbox" checked> ${i+1}. ${escapeB(r.origen)}</label>
      <select aria-label="Barca ${i+1}"><option value="">Seleccioná la Barca</option>${barcas.map(b=>`<option value="${escapeB(b.id)}" ${r.id===b.id?"selected":""}>${escapeB(b.nombre)}${estadoCatalogo(b)==="inactiva"?" (inactiva)":""}</option>`).join("")}</select>
      <label>Fecha de reunión ${escapeB(r.fechaTexto)}<input type="date" max="${hoySV()}"></label>
      <div class="grillaB">${[...claves,"total"].map(k=>`<label>${categorias[k]||"Total informado"}<input type="number" data-k="${k}" min="0" placeholder="—" value="${r[k]??""}"></label>`).join("")}</div>
      <p class="text-sm text-blue-900"></p></article>`).join("")}
    <p id="sumaB" class="font-black text-blue-950" aria-live="polite"></p>
    ${demo?"":'<button type="button" id="guardarB">Guardar seleccionadas</button>'}`;
    const articulos=[...vista.querySelectorAll("article")],boton=q("#guardarB");
    function revisar(){
      const lote=[],ids=new Set();let errores=0,total=0,n=0;
      for(const a of articulos){
        const mensaje=a.querySelector("p");
        if(!a.querySelector("input").checked){mensaje.textContent="Excluida";continue;}
        n++;
        try{
          const v={};
          a.querySelectorAll("[data-k]").forEach(el=>v[el.dataset.k]=el.value);
          if(a.querySelector("input:invalid"))throw Error("Revisá los números y la fecha.");
          const info=validarAsistencia(v,v.total);
          total+=info.total;
          const id=a.querySelector("select").value,fecha=a.querySelector('[type=date]').value;
          const d=documentoBarca(barcas.find(b=>b.id===id),fecha,info,"whatsapp");
          if(ids.has(fecha+id))throw Error("Fila repetida. Revisá fecha y Barca.");
          ids.add(fecha+id);
          lote.push(d);
          mensaje.textContent=info.total+" asistentes · "+info.sinDesglose+" sin desglose";
        }catch(e){errores++;mensaje.textContent="⚠ "+e.message;}
      }
      q("#sumaB").textContent=n+" seleccionadas · "+total+" asistentes calculados · "+errores+" por revisar";
      q("#balanceB").textContent=total+" asistentes calculados";
      if(boton)boton.disabled=!!errores||!n||n>30;
      return lote;
    }
    vista.oninput=revisar;
    q("#aplicarB").onclick=()=>{
      articulos.forEach((a,i)=>{const f=a.querySelector("[type=date]");if(!f.value&&!filas[i].fechaTexto&&a.querySelector("input").checked)f.value=q("#comunB").value;});revisar();
    };
    revisar();
    if(boton)boton.onclick=async()=>{
      const datos=revisar();
      if(boton.disabled||!confirm("¿Guardar estas reuniones? Verificá las fechas y totales.\n"+datos.map(d=>d.fecha+" · "+d.barca+" · "+d.total).join("\n")))return;
      root.querySelectorAll("input,button,textarea,select").forEach(e=>e.disabled=true);
      try{
        await escribirBarcas(datos);
        vista.oninput=null;
        vista.textContent=datos.length+" reuniones guardadas. Mostrando la semana de la primera reunión.";
        texto.value="";
        c.abrirSemana?.();await cargarPanelSemanalBarcas(c,barcas,new Date(datos[0].fecha+"T12:00:00"));
      }catch(e){alert(e.message);}
      finally{root.querySelectorAll("input,button,textarea,select").forEach(e=>e.disabled=false);}
    };
  }
}


// Catálogo RED STATS. Los permisos definitivos los aplican las reglas de Firestore.
function equivalencias(b){
  const lista=Array.isArray(b.aliasStats)?b.aliasStats:Array.isArray(b.alias)?b.alias:[];
  const santa=limpio(b.nombre)==="antiguo cuscatlan" && !Array.isArray(b.aliasStats);
  return [...new Set([...lista,...(santa?["Santa Elena","Sta. Elena"]:[])])].filter(x=>typeof x==="string"&&x.trim());
}
function reconoce(b,nombre){
  return [b.nombre,...equivalencias(b)].some(x=>limpio(x)===limpio(nombre));
}
function estadoCatalogo(b,fecha=hoySV()){
  const cambios=Object.entries(b.historialStats||{}).filter(([d])=>d<=fecha).sort(([a],[z])=>z.localeCompare(a));
  return cambios[0]?.[1] || "activa";
}
function validarNombres(lista,id,nombre,alias){
  const claves=[nombre,...alias].map(limpio);
  if(claves.some(x=>!x)||new Set(claves).size!==claves.length)throw Error("Hay nombres o alias repetidos o vacíos.");
  for(const x of claves){
    const anterior=lista.find(b=>b.id===id);
    if(anterior && x===limpio(nombre)&&anterior.nombre===nombre)continue;
    const otro=lista.find(b=>b.id!==id&&reconoce(b,x));
    if(otro)throw Error("El nombre o alias «"+x+"» coincide con "+otro.nombre+". Revisá los dos registros.");
  }
}
async function verificarAdmin(){
  const u=auth.currentUser;
  if(!u?.email)return false;
  try{
    const snap=await getDoc(doc(db,"usuarios",u.email));
    if(!snap.exists()||auth.currentUser?.uid!==u.uid)return false;
    const p=snap.data();
    return p.activo!==false && p.estado!=="inactivo" &&
      (p.rol==="admin" || p.puedeEditarBarcas===true);
  }catch(err){
    console.warn("RED STATS · No se verificó el permiso de Barcas",err.code);
    return false;
  }
}
function montarCatalogo(c,lista,contexto){
  const registro=c.firstElementChild, panel=c.querySelector("#panelSemanalBarcas");
  const nav=document.createElement("nav"), catalogo=document.createElement("section");
  nav.setAttribute("aria-label","Secciones de Barcas");
  nav.className="flex flex-wrap gap-2 mb-4";
  c.prepend(nav); c.append(panel,catalogo);
  const vistas=[registro,panel,catalogo];
  const abrir=i=>vistas.forEach((v,j)=>{
    v.hidden=i!==j;
    nav.children[j].className="rounded-xl px-4 py-3 font-bold "+(i===j?"bg-blue-900 text-white":"bg-slate-100 text-blue-950");
    nav.children[j].setAttribute("aria-pressed",String(i===j));
  });
  ["Registro","Control semanal","Catálogo"].forEach((t,i)=>{
    const btn=document.createElement("button");btn.type="button";btn.textContent=t;
    btn.onclick=()=>abrir(i);nav.append(btn);
  });
  c.abrirSemana=()=>abrir(1);
  abrir(contexto?.vistaCatalogo?2:0);
  const e=escapeB;
  const etiquetas={activa:"Activa",opcional:"Sin reporte obligatorio",inactiva:"Inactiva"};
  const op=(k,v,sel)=>`<option value="${e(k)}" ${k===sel?"selected":""}>${e(v)}</option>`;
  catalogo.innerHTML=`<style>
  .rsCat input,.rsCat select,.rsCat textarea{padding:10px;border:1px solid #d2dfeb;border-radius:10px;width:100%;min-width:0;background:white;color:#142854}
  .rsCat button{border-radius:10px;background:#183269;color:white;font-weight:700;padding:9px 15px}
  .rsCat button:disabled{opacity:.5}
  .rsCat .fila{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:14px 0;border-bottom:1px solid #dde7ef}
  .rsCat .reja{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(235px,100%),1fr));gap:12px}
  .rsCat small{color:#48617e;display:block}
  .rsCat label{font-size:14px;font-weight:600}
  </style>
  <h3 class="text-xl font-black text-blue-950">Catálogo de Barcas</h3>
  <div class="fila"><input aria-label="Buscar Barca" type="search" style="flex:2 1 200px" placeholder="Nombre, anfitrión, zona o alias">
  <select aria-label="Estado" style="flex:1 1 155px"><option value="">Todos los estados</option>${Object.entries(etiquetas).map(([k,v])=>op(k,v)).join("")}</select>
  <button type="button" hidden>Nueva Barca</button></div>
  <small role="status">Verificando permisos de edición…</small>
  <div data-editor></div><div data-resultados></div>`;
  catalogo.className="rsCat";
  const q=s=>catalogo.querySelector(s),buscar=q("input"),filtro=q("select"),nuevo=q("button"),editor=q("[data-editor]"),resultados=q("[data-resultados]"),mensaje=q("small");
  let admin=false;
  function pintar(){
    const visibles=lista.filter(b=>(!filtro.value||estadoCatalogo(b)===filtro.value)&&normal([b.nombre,b.anfitrion,b.zona,...equivalencias(b)].join(" ")).includes(normal(buscar.value.trim())));
    resultados.innerHTML=`<p class="mt-4 font-bold">${visibles.length} de ${lista.length} Barcas</p>`+visibles.map(b=>`<div class="fila">
      <div style="flex:1 1 215px;overflow-wrap:anywhere"><strong>${e(b.nombre)}</strong>
      <small>${e(b.anfitrion||"Sin anfitrión")} · ${e(b.horario||"Sin horario")}</small>
      <small>${estadoCatalogo(b)==="inactiva"||b.mostrarEnWeb===false?"Web · Oculta":"Web · Visible"}</small>
      <small>${e(b.zona)} · Alias: ${e(equivalencias(b).join(", ")||"—")}</small></div>
      <b style="color:${estadoCatalogo(b)==="activa"?"#047857":"#974600"}">${etiquetas[estadoCatalogo(b)]}</b>
      ${admin?'<button type="button">Editar</button>':""}</div>`).join("");
    resultados.querySelectorAll("button").forEach((btn,i)=>btn.onclick=()=>editar(visibles[i]));
  }
  function editar(b={}){
    if(!admin)return;
    const campos={nombre:"Nombre oficial",anfitrion:"Anfitrión o encargado",zona:"Zona",horario:"Horario público",ubicacion:"Enlace de ubicación (HTTPS)"};
    editor.innerHTML=`<form class="rounded-2xl p-4 bg-slate-50">
    <h4 class="font-black text-blue-950">${b.id?"Editar Barca":"Nueva Barca"}</h4>
    <p class="my-3 text-sm">Este catálogo es de lectura pública. No incluyás teléfonos privados, credenciales ni datos internos en ningún campo. Las Barcas inactivas se ocultan del directorio web.</p>
    <div class="reja">${Object.entries(campos).map(([k,v])=>`<label>${v}<input name="${k}" maxlength="160" value="${e(b[k])}" ${k==="nombre"?"required":""}></label>`).join("")}
    <label>Información pública<textarea name="info">${e(b.info)}</textarea></label><label>Alias de WhatsApp, separados por comas<textarea name="aliasStats" maxlength="600">${e(equivalencias(b).join(", "))}</textarea></label>
    <label>Tipo<select name="tipoStats">${["General","Jóvenes","Infantil"].map(t=>op(t,t,b.tipoStats)).join("")}</select></label>
    <label>Mostrar en página web institucional<select name="mostrarEnWeb"><option value="si" ${b.mostrarEnWeb!==false?"selected":""}>Sí, mientras esté activa u opcional</option><option value="no" ${b.mostrarEnWeb===false?"selected":""}>No, ocultar del directorio</option></select></label>
    <label>Estado en RED STATS<select name="situacion">${Object.entries(etiquetas).map(([k,v])=>op(k,v,estadoCatalogo(b))).join("")}</select></label>
    <label>Fecha efectiva del cambio de estado<input type="date" name="desde" required value="${hoySV()}" max="${hoySV()}"></label></div>
    <small>El estado se aplica al cierre de la semana o al día de hoy si sigue abierta. Las reuniones ya reportadas se conservan. La visibilidad solo controla el directorio. Los documentos de Firestore siguen siendo de lectura pública.</small>
    <div class="fila"><button>Guardar cambios</button><button type="button" style="background:#516579">Cancelar</button></div>
    <p role="alert" class="text-red-700"></p></form>`;
    const form=editor.querySelector("form");
    form.querySelector('[type=button]').onclick=()=>editor.replaceChildren();
    form.scrollIntoView({block:"center"});
    form.onsubmit=async ev=>{
      ev.preventDefault();
      const out=form.querySelector("[role=alert]");
      const f=Object.fromEntries(new FormData(form));
      const cambio={mostrarEnWeb:f.mostrarEnWeb==="si",info:f.info.trim(),tipoStats:f.tipoStats,aliasStats:f.aliasStats.split(/[,\n;]/).map(x=>x.trim()).filter(Boolean)};
      for(const k of Object.keys(campos))cambio[k]=f[k].trim();
      const ref=b.id?doc(db,"barcas",b.id):doc(collection(db,"barcas"));
      if(!b.id||f.situacion!==estadoCatalogo(b)){
        const hist={...b.historialStats};
        if(!b.id&&f.desde>"0001-01-01")hist["0001-01-01"]="inactiva";
        if(Object.keys(hist).some(d=>d>f.desde)){out.textContent="Hay un cambio de estado posterior. Revisá la fecha.";return;}
        hist[f.desde]=f.situacion;cambio.historialStats=hist;
      }
      let terminado=false;
      try{
        if(cambio.ubicacion && cambio.ubicacion!==b.ubicacion && new URL(cambio.ubicacion).protocol!=="https:")throw Error("El enlace debe usar HTTPS.");
        if(Object.values(cambio).some(v=>typeof v==="string"&&/[<>]/.test(v)))throw Error("Usá texto sin etiquetas HTML.");
        validarNombres(lista,b.id,cambio.nombre,cambio.aliasStats);
        if(!confirm("¿Guardar "+cambio.nombre+" en el catálogo compartido? Se recargará Barcas y se cerrará cualquier importación sin guardar."))return;
        catalogo.inert=true;
        if(!(await verificarAdmin()))throw Error("No se pudo verificar el permiso de edición.");
        const actual=await getDocs(collection(db,"barcas"));
        validarNombres(actual.docs.map(x=>({...x.data(),id:x.id})),b.id,cambio.nombre,cambio.aliasStats);
        await runTransaction(db,async tx=>{
          const snap=await tx.get(ref);
          if(snap.exists()!==!!b.id)throw Error("El catálogo cambió. Volvé a abrir Barcas.");
          if(b.id){
            const anterior=snap.data();
            for(const k of [...Object.keys(cambio),"historialStats","alias"])if(JSON.stringify(b[k])!==JSON.stringify(anterior[k]))throw Error("Otro usuario cambió el registro. Volvé a abrir Barcas.");
            tx.update(ref,cambio);
          }else tx.set(ref,{...cambio,fecha:serverTimestamp()});
        });
        terminado=true;
        alert("Barca guardada.");
        await cargarCatalogoBarcas(c.parentElement,{...contexto,vistaCatalogo:true});
      }catch(err){out.textContent=(terminado?"Guardado. Recargá Barcas. ":"No se pudo guardar. ")+err.message;}
      finally{catalogo.inert=false;}
    };
  }
  buscar.oninput=filtro.onchange=pintar;
  nuevo.onclick=()=>editar();
  pintar();
  verificarAdmin().then(ok=>{
    admin=ok;nuevo.hidden=!ok;
    mensaje.textContent=ok?"Administración · Los cambios se confirman antes de guardar.":"Solo lectura · Se requiere una cuenta activa con rol admin o permiso de edición de Barcas.";
    pintar();
  });
}


