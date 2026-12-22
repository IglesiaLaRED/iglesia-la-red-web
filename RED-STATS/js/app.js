// ======================================================
// RED STATS — Aplicación principal
// Iglesia La RED
// ======================================================

import { auth, db } from "../firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  collection,
  getDocs,
  addDoc,
  query,
  orderBy,
  serverTimestamp,
  doc,
  getDoc, getDocFromServer,
  setDoc, runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import { renderProgramaciones } from "./modules/programaciones.js";
import { renderAcomodacion } from "./modulos/acomodacion.js";
import { renderSeguridad } from "./modulos/seguridad.js";
import { renderComunicaciones } from "./modulos/comunicaciones.js";

// ======================================================
// MÓDULOS SEMANALES
// ======================================================

import { renderBarcas } from "./modulos/barcas.js";
import { renderAgradecidosIlopango } from "./modulos/agradecidos-ilopango.js";
import { renderAgradecidosCentroHistorico } from "./modulos/agradecidos-centro-historico.js";
import { renderComedorInfantil } from "./modulos/comedor-infantil.js";



// ======================================================
// ELEMENTOS
// ======================================================

const pantallaCarga = document.getElementById("pantallaCarga");

const menuLateral = document.getElementById("menuLateral");
const fondoMenu = document.getElementById("fondoMenu");
const btnAbrirMenu = document.getElementById("btnAbrirMenu");

const btnCerrarSesion = document.getElementById("btnCerrarSesion");

const nombreUsuario = document.getElementById("nombreUsuario");
const nombreUsuarioHeader =
  document.getElementById("nombreUsuarioHeader");

const rolUsuarioHeader =
  document.getElementById("rolUsuarioHeader");

const avatarUsuario =
  document.getElementById("avatarUsuario");

const mensajeBienvenida =
  document.getElementById("mensajeBienvenida");

const menuUsuarios =
  document.getElementById("menuUsuarios");

const contenidoModulo =
  document.getElementById("contenidoModulo");


// ======================================================
// LEER DATOS LOCALES
// ======================================================

function obtenerDatosUsuario() {

  const datosGuardados =
    localStorage.getItem("redStatsUsuario");

  if (!datosGuardados) {
    return null;
  }

  try {

    return JSON.parse(datosGuardados);

  } catch (error) {

    console.error(
      "No fue posible leer los datos del usuario:",
      error
    );

    return null;

  }

}


// ======================================================
// MOSTRAR USUARIO
// ======================================================

function mostrarUsuario(datosUsuario, usuarioFirebase) {

  const nombre =
    datosUsuario?.nombre ||
    usuarioFirebase?.displayName ||
    "Usuario";

  const rol =
    datosUsuario?.rol ||
    "coordinador";

  const primeraLetra =
    nombre.trim().charAt(0).toUpperCase() || "U";

  if (nombreUsuario) {
    nombreUsuario.textContent = nombre;
  }

  if (nombreUsuarioHeader) {
    nombreUsuarioHeader.textContent = nombre;
  }

  if (rolUsuarioHeader) {
    rolUsuarioHeader.textContent = rol;
  }

  if (avatarUsuario) {
    avatarUsuario.textContent = primeraLetra;
  }

  configurarBienvenida(nombre, rol);
  configurarPermisos(rol, datosUsuario?.ministerioStats || null);

}


// ======================================================
// MENSAJE SEGÚN ROL
// ======================================================

function configurarBienvenida(nombre, rol) {

  const mensajes = {

    superadmin:
      `Bienvenido nuevamente, ${nombre}. Tienes acceso completo al centro de mando de RED Stats.`,

    admin:
      `Bienvenido, ${nombre}. Desde aquí puedes supervisar programaciones, reportes y estadísticas.`,

    pastor:
      `Bienvenido, ${nombre}. Aquí encontrarás el panorama general de los servicios y ministerios.`,

    coordinador:
      `Bienvenido, ${nombre}. Aquí encontrarás los reportes y tareas correspondientes a tu ministerio.`,

    lider:
      `Bienvenido, ${nombre}. Gracias por liderar y servir con excelencia en Iglesia La RED.`,

    servidor:
      `Bienvenido, ${nombre}. Gracias por servir y contribuir con las estadísticas oficiales.`

  };

  if (!mensajeBienvenida) return;

  mensajeBienvenida.textContent =
    mensajes[rol] ||
    `Bienvenido, ${nombre}, a la plataforma oficial de estadísticas de Iglesia La RED.`;

}


// ======================================================
// MENÚ SEGÚN PERMISOS
// ======================================================

function configurarPermisos(
  rol,
  ministerioStats = null
) {

  const rolesAdministrativos = [
    "superadmin",
    "admin"
  ];


  const esAdministrador =
    rolesAdministrativos.includes(
      rol
    );


  const ministeriosOperativos = [
    "acomodacion",
    "seguridad",
    "comunicaciones"
  ];


  const esUsuarioMinisterial =
    ministeriosOperativos.includes(
      ministerioStats
    );


  // ==========================================
  // USUARIOS
  // ==========================================

  if (menuUsuarios) {

    if (esAdministrador) {

      menuUsuarios.classList.remove(
        "hidden"
      );

      menuUsuarios.classList.add(
        "flex"
      );

    } else {

      menuUsuarios.classList.add(
        "hidden"
      );

      menuUsuarios.classList.remove(
        "flex"
      );

    }

  }


  // ==========================================
  // PROGRAMACIONES
  // ==========================================

  const menuProgramaciones =
    document.querySelector(
      '[data-modulo="programaciones"]'
    );


  if (menuProgramaciones) {

    menuProgramaciones.classList.toggle(
      "hidden",
      esUsuarioMinisterial
    );

  }


  // ==========================================
  // ESTADÍSTICAS
  // ==========================================

  const menuEstadisticas =
    document.querySelector(
      '[data-modulo="estadisticas"]'
    );


  if (menuEstadisticas) {

    menuEstadisticas.classList.toggle(
      "hidden",
      esUsuarioMinisterial
    );

  }


  // ==========================================
  // MÓDULOS SEMANALES
  // Acomodación / Seguridad / Comunicaciones
  // no deben verlos.
  // ==========================================

  const modulosSemanales = [
    "barcas",
    "agradecidos-ilopango",
    "agradecidos-centro-historico",
    "comedor-infantil"
  ];


  modulosSemanales.forEach(
    (modulo) => {

      const boton =
        document.querySelector(
          `[data-modulo="${modulo}"]`
        );


      if (!boton) {
        return;
      }


      boton.classList.toggle(
        "hidden",
        esUsuarioMinisterial
      );

    }
  );

}
// ======================================================
// MENÚ MÓVIL
// ======================================================

function abrirMenu() {

  menuLateral?.classList.remove("-translate-x-full");
  fondoMenu?.classList.remove("hidden");

}


function cerrarMenu() {

  menuLateral?.classList.add("-translate-x-full");
  fondoMenu?.classList.add("hidden");

}


btnAbrirMenu?.addEventListener(
  "click",
  abrirMenu
);

fondoMenu?.addEventListener(
  "click",
  cerrarMenu
);


// ======================================================
// NAVEGACIÓN
// ======================================================

document
  .querySelectorAll(".opcion-menu")
  .forEach((boton) => {

    boton.addEventListener("click", () => {

      document
        .querySelectorAll(".opcion-menu")
        .forEach((opcion) => {

          opcion.classList.remove("bg-white/15");
          opcion.classList.add("text-blue-100");

        });

      boton.classList.add("bg-white/15");
      boton.classList.remove("text-blue-100");

      if (window.innerWidth < 1024) {
        cerrarMenu();
      }

      const modulo = boton.dataset.modulo;

      cargarModulo(modulo);

    });

  });

// ======================================================
// NAVEGACIÓN SEMANAL GLOBAL
// ======================================================

let desplazamientoSemanas = 0;


// ======================================================
// CARGAR MÓDULOS
// ======================================================

function cargarModulo(modulo) {
  contenidoModulo?.parentElement?.classList.remove("rd-ancho");
  document.getElementById("rdDigital")?.removeAttribute("aria-current");
  document.getElementById("rdCasa")?.removeAttribute("aria-current");
  if (modulo === "usuarios" && contenidoModulo) {
    contenidoModulo.className = "mt-7";
    const panel = document.createElement("div");
    panel.textContent = "Cargando usuarios…";
    contenidoModulo.replaceChildren(panel);
    import("./modulos/usuarios.js")
      .then(({renderUsuarios}) => panel.isConnected && renderUsuarios(panel))
      .catch(error => {
        console.error("Error al cargar Usuarios", error);
        panel.textContent = "No se pudo cargar Usuarios. Podés seguir usando los demás módulos.";
      });
    return;
  }

  if (!contenidoModulo) return;

  // ====================================================
  // BARCAS
  // ====================================================

  if (modulo === "barcas") {

    contenidoModulo.className =
      "mt-7";

    renderBarcas(
      contenidoModulo
    );

    return;

  }

  // ====================================================
  // AGRADECIDOS CON DIOS — ILOPANGO
  // ====================================================

  if (modulo === "agradecidos-ilopango") {

    contenidoModulo.className =
      "mt-7";

    renderAgradecidosIlopango(
      contenidoModulo
    );

    return;

  }

// ====================================================
// AGRADECIDOS CON DIOS — CENTRO HISTÓRICO
// ====================================================

if (modulo === "agradecidos-centro-historico") {

  contenidoModulo.className =
    "mt-7";

  renderAgradecidosCentroHistorico(
    contenidoModulo
  );

  return;

}

// ====================================================
// COMEDOR INFANTIL
// ====================================================

if (modulo === "comedor-infantil") {

  contenidoModulo.className =
    "mt-7";

  renderComedorInfantil(
    contenidoModulo
  );

  return;

}
  
  // ====================================================
  // DASHBOARD
  // ====================================================

  if (modulo === "dashboard") {

    contenidoModulo.className =
      "mt-7 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-7";

    contenidoModulo.innerHTML = `
      <div class="flex min-h-52 items-center justify-center text-center">

        <div>

          <div class="text-5xl">
            ⏳
          </div>

          <p class="mt-4 font-bold text-blue-950">
            Cargando estado semanal...
          </p>

          <p class="mt-2 text-sm text-slate-500">
            RED Stats está consultando las programaciones de esta semana.
          </p>

        </div>

      </div>
    `;

    cargarDashboard();

    return;

  }

// ======================================================
// DASHBOARD — ESTADO SEMANAL
// ======================================================

async function cargarDashboard() {

  try {


        // ====================================================
    // USUARIO DEL DASHBOARD
    // ====================================================

    const datosUsuario =
      obtenerDatosUsuario();

    const rol =
      datosUsuario?.rol || "";

    const ministerioStats =
      datosUsuario?.ministerioStats || null;

    const ministeriosOperativos = [
      "acomodacion",
      "seguridad",
      "comunicaciones"
    ];

    const esUsuarioMinisterial =
      ministeriosOperativos.includes(
        ministerioStats
      );
    // ====================================================
    // OBTENER SEMANA ACTUAL
    // ====================================================

    const hoy =
  new Date();

hoy.setDate(
  hoy.getDate() + (desplazamientoSemanas * 7)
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
      hoy.getDate() + diferenciaLunes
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

    domingo.setHours(
      23,
      59,
      59,
      999
    );


    // ====================================================
    // CONVERTIR FECHAS A YYYY-MM-DD
    // ====================================================

    const convertirFecha =
      (fecha) => {

        const year =
          fecha.getFullYear();

        const month =
          String(
            fecha.getMonth() + 1
          ).padStart(
            2,
            "0"
          );

        const day =
          String(
            fecha.getDate()
          ).padStart(
            2,
            "0"
          );

        return `${year}-${month}-${day}`;

      };


    const fechaInicio =
      convertirFecha(lunes);

    const fechaFin =
      convertirFecha(domingo);

    const formatearFechaHumana =
  (fechaTexto) => {

    const fecha =
      new Date(`${fechaTexto}T12:00:00`);

    return fecha.toLocaleDateString(
      "es-SV",
      {
        day: "numeric",
        month: "long"
      }
    );

  };
    
    // ====================================================
    // LEER PROGRAMACIONES
    // ====================================================

    const snapshot =
      await getDocs(
        collection(
          db,
          "programaciones"
        )
      );


    let programaciones =
  snapshot.docs
        .map(
          (documento) => ({
            id: documento.id,
            ...documento.data()
          })
        )
        .filter(
          (programacion) =>
            programacion.fecha >= fechaInicio &&
            programacion.fecha <= fechaFin
        );

    // ====================================================
    // USUARIO MINISTERIAL → SOLO SU MINISTERIO
    // ====================================================

    if (esUsuarioMinisterial) {

      programaciones =
        programaciones.filter(
          (programacion) =>
            programacion.ministerio ===
            ministerioStats
        );

    }
    
    // ====================================================
    // CALCULAR INDICADORES
    // ====================================================

// ====================================================
// ESTADO REAL DE CADA PROGRAMACIÓN
// ====================================================

const ahora =
  new Date();


const programacionesConEstado =
  programaciones.map(
    (programacion) => {

      if (
        programacion.estado ===
        "completado"
      ) {

        return {
          ...programacion,
          estadoDashboard:
            "recibido"
        };

      }


      const fechaHoraServicio =
        new Date(
          `${programacion.fecha}T${
            programacion.hora ||
            "23:59"
          }:00`
        );


      const estadoDashboard =
        fechaHoraServicio <= ahora
          ? "pendiente"
          : "proximo";


      return {
        ...programacion,
        estadoDashboard
      };

    }
  );


const recibidos =
  programacionesConEstado.filter(
    (programacion) =>
      programacion.estadoDashboard ===
      "recibido"
  ).length;


const pendientes =
  programacionesConEstado.filter(
    (programacion) =>
      programacion.estadoDashboard ===
      "pendiente"
  ).length;


const proximos =
  programacionesConEstado.filter(
    (programacion) =>
      programacion.estadoDashboard ===
      "proximo"
  ).length;

    const requeridosHastaAhora =
  recibidos + pendientes;

const porcentajeCumplimiento =
  requeridosHastaAhora > 0
    ? Math.round(
        (recibidos / requeridosHastaAhora) * 100
      )
    : 100;

    // Un servicio puede tener tres programaciones:
    // Acomodación, Seguridad y Comunicaciones.
    // Aquí se cuenta solamente una vez.

    const servicios =
      new Set(
        programaciones.map(
          (programacion) =>
            `${programacion.fecha}|${programacion.servicio}`
        )
      );


    const ministerios =
      new Set(
        programaciones
          .map(
            (programacion) =>
              programacion.ministerio
          )
          .filter(Boolean)
      );


    // ====================================================
    // ACTUALIZAR TARJETAS
    // ====================================================

    const tarjetaRecibidos =
      document.getElementById(
        "dashboardReportesRecibidos"
      );

    const tarjetaPendientes =
      document.getElementById(
        "dashboardReportesPendientes"
      );

    const tarjetaServicios =
      document.getElementById(
        "dashboardServicios"
      );

    const tarjetaMinisterios =
      document.getElementById(
        "dashboardMinisterios"
      );


    if (tarjetaRecibidos) {
      tarjetaRecibidos.textContent =
        recibidos;
    }


    if (tarjetaPendientes) {
      tarjetaPendientes.textContent =
        pendientes;
    }


    if (tarjetaServicios) {
      tarjetaServicios.textContent =
        servicios.size;
    }


    if (tarjetaMinisterios) {
      tarjetaMinisterios.textContent =
        ministerios.size;
    }


    // ====================================================
    // CENTRO DE MANDO
    // ====================================================

    // ====================================================
    // AGRUPAR PROGRAMACIONES POR SERVICIO
    // ====================================================

    const serviciosAgrupados = {};

    programacionesConEstado.forEach(
      (programacion) => {

        const clave =
          `${programacion.fecha}|${programacion.servicio}`;

        if (!serviciosAgrupados[clave]) {

          serviciosAgrupados[clave] = {
            fecha:
              programacion.fecha,

            servicio:
              programacion.servicio,

            hora:
              programacion.hora || "",

            ministerios: {}
          };

        }

        serviciosAgrupados[clave]
          .ministerios[
            programacion.ministerio
          ] = programacion;

      }
    );


    // ====================================================
    // NOMBRES VISUALES
    // ====================================================

    const nombresMinisterios = {
      acomodacion:
        "Acomodación",

      seguridad:
        "Seguridad",

      comunicaciones:
        "Comunicaciones"
    };


    const nombresServicios = {
      martes:
        "Martes",

      jueves:
        "Jueves",

      domingo8:
        "Domingo 8:00 AM",

      domingo10:
        "Domingo 10:00 AM"
    };


    // ====================================================
    // CREAR TARJETAS DE SERVICIOS
    // ====================================================

    const htmlServicios =
      Object.values(
        serviciosAgrupados
      )
        .sort(
          (a, b) =>
            `${a.fecha} ${a.hora}`.localeCompare(
              `${b.fecha} ${b.hora}`
            )
        )
        .map(
          (grupo) => {

            const ministeriosEsperados =
  esUsuarioMinisterial
    ? [ministerioStats]
    : [
        "acomodacion",
        "seguridad",
        "comunicaciones"
      ];


            const filasMinisterios =
              ministeriosEsperados
                .map(
                  (ministerio) => {

                    const programacion =
                      grupo.ministerios[
                        ministerio
                      ];


                    let icono =
                      "—";

                    let texto =
                      "Sin programación";

                    let clases =
                      "text-slate-400";


                    if (programacion) {

                      if (
                        programacion.estadoDashboard ===
                        "recibido"
                      ) {

                        icono =
                          "✅";

                        texto =
                          "Recibido";

                        clases =
                          "text-green-700";

                      } else if (
                        programacion.estadoDashboard ===
                        "pendiente"
                      ) {

                        icono =
                          "⏳";

                        texto =
                          "Pendiente";

                        clases =
                          "text-amber-700";

                      } else {

                        icono =
                          "○";

                        texto =
                          "Próximo";

                        clases =
                          "text-slate-500";

                      }

                    }


                    return `
                      <div
                        class="flex items-center justify-between gap-4 border-b border-slate-100 py-3 last:border-b-0"
                      >

                        <p class="font-semibold text-blue-950">
                          ${nombresMinisterios[ministerio]}
                        </p>

                        <p class="font-bold ${clases}">
                          ${icono} ${texto}
                        </p>

                      </div>
                    `;

                  }
                )
                .join("");


            const recibidosServicio =
              ministeriosEsperados.filter(
                (ministerio) =>
                  grupo.ministerios[
                    ministerio
                  ]?.estadoDashboard ===
                  "recibido"
              ).length;


            const pendientesServicio =
              ministeriosEsperados.filter(
                (ministerio) =>
                  grupo.ministerios[
                    ministerio
                  ]?.estadoDashboard ===
                  "pendiente"
              ).length;


            const proximosServicio =
              ministeriosEsperados.filter(
                (ministerio) =>
                  grupo.ministerios[
                    ministerio
                  ]?.estadoDashboard ===
                  "proximo"
              ).length;


            let resumenServicio = "";

if (
  recibidosServicio ===
  ministeriosEsperados.length
) {

              resumenServicio = `
                <div
                  class="mt-4 rounded-xl bg-green-50 px-4 py-3 text-center font-black text-green-700"
                >
                  🎯 ${recibidosServicio} / ${ministeriosEsperados.length} · SERVICIO COMPLETO
                </div>
              `;

            } else if (
              pendientesServicio > 0
            ) {

              resumenServicio = `
                <div
                  class="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-center font-bold text-amber-700"
                >
                  ⏳ ${recibidosServicio} / ${ministeriosEsperados.length} recibidos ·
                  ${pendientesServicio} pendientes
                </div>
              `;

            } else if (
              proximosServicio > 0
            ) {

              resumenServicio = `
                <div
                  class="mt-4 rounded-xl bg-blue-50 px-4 py-3 text-center font-bold text-blue-700"
                >
                  ○ Próximo servicio
                </div>
              `;

            }


            return `
              <article
                class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >

                <div
                  class="flex flex-col gap-1 border-b border-slate-200 pb-4"
                >

                  <p
                    class="text-xs font-bold uppercase tracking-wider text-cyan-600"
                  >
                    ${formatearFechaHumana(grupo.fecha)}
                  </p>

                  <h4
                    class="text-xl font-black text-blue-950"
                  >
                    ${
                      nombresServicios[
                        grupo.servicio
                      ] ||
                      grupo.servicio
                    }
                    ${
                      grupo.hora
                        ? `· ${grupo.hora}`
                        : ""
                    }
                  </h4>

                </div>


                <div class="mt-2">
                  ${filasMinisterios}
                </div>


                ${resumenServicio}

              </article>
            `;

          }
        )
        .join("");
    
    if(document.getElementById("rdCasa")?.hasAttribute("aria-current"))return;
    contenidoModulo.innerHTML = `
      <div>

        <p class="text-sm font-semibold text-cyan-600">
          Resumen semanal
        </p>

        <h3 class="mt-1 text-2xl font-black text-blue-950">
          Estado general de los reportes
        </h3>

        <div class="mt-4 flex flex-wrap items-center gap-2">

  <button
    id="btnSemanaAnterior"
    type="button"
    class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-blue-900 shadow-sm transition hover:bg-blue-50"
  >
    ← Semana anterior
  </button>

  <button
    id="btnSemanaActual"
    type="button"
    class="rounded-xl bg-blue-950 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-900"
  >
    Esta semana
  </button>

  <button
    id="btnSemanaSiguiente"
    type="button"
    class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-blue-900 shadow-sm transition hover:bg-blue-50"
  >
    Semana siguiente →
  </button>

</div>

<p class="mt-3 text-sm font-semibold text-slate-500">
  📅 Semana del ${formatearFechaHumana(fechaInicio)}
  al ${formatearFechaHumana(fechaFin)}
</p>


        <div class="mt-7 grid gap-4 sm:grid-cols-3">

          <div
            class="rounded-2xl border border-green-200 bg-green-50 p-5"
          >

            <p class="text-sm font-semibold text-green-700">
              Reportes recibidos
            </p>

            <p class="mt-2 text-3xl font-black text-green-800">
              ${recibidos}
            </p>

          </div>


          <div
            class="rounded-2xl border border-amber-200 bg-amber-50 p-5"
          >

            <p class="text-sm font-semibold text-amber-700">
              Reportes pendientes
            </p>

            <p class="mt-2 text-3xl font-black text-amber-800">
              ${pendientes}
            </p>

          </div>


          <div
            class="rounded-2xl border border-blue-200 bg-blue-50 p-5"
          >

          <p class="text-sm font-semibold text-blue-700">
  Cumplimiento hasta ahora
</p>

<p class="mt-2 text-3xl font-black text-blue-950">
  ${recibidos} / ${requeridosHastaAhora}
</p>

<p class="mt-1 text-xs font-semibold text-blue-600">
  ${porcentajeCumplimiento}% al día
</p>

          </div>

        </div>


     <div class="mt-8">

  <div class="mb-5">

    <p class="text-sm font-semibold text-cyan-600">
      Servicios de la semana
    </p>

    <h4 class="mt-1 text-xl font-black text-blue-950">
      Seguimiento por ministerio
    </h4>

  </div>


  <div class="grid gap-5 lg:grid-cols-2">

    ${
      htmlServicios ||
      `
        <div
          class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center lg:col-span-2"
        >
          <p class="font-bold text-blue-950">
            No hay servicios programados esta semana.
          </p>
        </div>
      `
    }

  </div>

</div>

      </div>
    `;

    const btnSemanaAnterior =
  document.getElementById("btnSemanaAnterior");

const btnSemanaActual =
  document.getElementById("btnSemanaActual");

const btnSemanaSiguiente =
  document.getElementById("btnSemanaSiguiente");


if (btnSemanaAnterior) {

  btnSemanaAnterior.onclick = () => {

    console.log("⬅️ Semana anterior");

    desplazamientoSemanas -= 1;

    cargarDashboard();

  };

}


if (btnSemanaActual) {

  btnSemanaActual.onclick = () => {

    console.log("📅 Esta semana");

    desplazamientoSemanas = 0;

    cargarDashboard();

  };

}


if (btnSemanaSiguiente) {

  btnSemanaSiguiente.onclick = () => {

    console.log("➡️ Semana siguiente");

    desplazamientoSemanas += 1;

    cargarDashboard();

  };

}

    console.log(
      "RED Stats | Dashboard:",
      {
        fechaInicio,
        fechaFin,
        programaciones:
          programaciones.length,
        recibidos,
        pendientes,
        proximos,
        servicios:
          servicios.size,
        ministerios:
          ministerios.size
      }
    );


  } catch (error) {

    console.error(
      "Error al cargar Dashboard:",
      error
    );


    if(document.getElementById("rdCasa")?.hasAttribute("aria-current"))return;
    contenidoModulo.innerHTML = `
      <div class="py-12 text-center">

        <div class="text-5xl">
          ⚠️
        </div>

        <p class="mt-4 font-bold text-red-700">
          No fue posible cargar el Dashboard.
        </p>

        <p class="mt-2 text-sm text-slate-500">
          Revisa la consola para obtener más información.
        </p>

      </div>
    `;

  }

}
  
  // ====================================================
  // PROGRAMACIONES
  // ====================================================

  if (modulo === "programaciones") {

    contenidoModulo.className = "mt-7";

    contenidoModulo.innerHTML =
      renderProgramaciones();

    configurarEventosProgramaciones();

    return;

  }


  // ====================================================
  // REPORTES
  // ====================================================

  if (modulo === "reportes") {

    contenidoModulo.className = "mt-7";

    const datosUsuario =
      obtenerDatosUsuario();

    const rol =
      datosUsuario?.rol || "";

    const ministerioStats =
      datosUsuario?.ministerioStats || null;


    contenidoModulo.innerHTML = `
      <section class="space-y-6">

        <div>

          <p class="text-sm font-semibold text-cyan-600">
            Gestión de reportes
          </p>

          <h2 class="mt-1 text-3xl font-black text-blue-950">
            ${
              rol === "admin" || rol === "superadmin"
                ? "Reportes ministeriales"
                : "Mis reportes"
            }
          </h2>

          <p class="mt-2 text-sm text-slate-500">
            ${
              rol === "admin" || rol === "superadmin"
                ? "Supervisa los reportes asignados a los ministerios."
                : "Aquí aparecerán los reportes asignados a tu ministerio."
            }
          </p>

        </div>


        <div
          id="listaReportes"
          class="space-y-4"
        >

          <div class="flex min-h-52 items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center">

            <div>

              <div class="text-4xl">
                ⏳
              </div>

              <p class="mt-3 font-bold text-blue-950">
                Cargando reportes...
              </p>

            </div>

          </div>

        </div>

      </section>
    `;


    cargarReportesUsuario(
      datosUsuario,
      rol,
      ministerioStats
    );

    return;

  }


  // ====================================================
  // ESTADÍSTICAS
  // ====================================================

  if (modulo === "estadisticas") {

    contenidoModulo.className =
      "mt-7";

    contenidoModulo.innerHTML = `
      <section class="space-y-6">

        <div>

          <p class="text-sm font-semibold text-cyan-600">
            Estadísticas oficiales
          </p>

          <h2 class="mt-1 text-3xl font-black text-blue-950">
            Asistencia y alcance
          </h2>

          <p class="mt-2 text-sm text-slate-500">
            Consolidación automática de los reportes ministeriales.
          </p>

        </div>


        <div
          id="estadisticasContenido"
          class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
        >

          <div class="flex min-h-52 items-center justify-center text-center">

            <div>

              <div class="text-5xl">
                ⏳
              </div>

              <p class="mt-4 font-bold text-blue-950">
                Consolidando estadísticas...
              </p>

              <p class="mt-2 text-sm text-slate-500">
                RED Stats está leyendo los reportes recibidos.
              </p>

            </div>

          </div>

        </div>

      </section>
    `;

    cargarEstadisticas();

    return;

  }
  
  // ====================================================
  // MÓDULOS PENDIENTES
  // ====================================================

  contenidoModulo.className =
    "mt-7 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-7";

  contenidoModulo.innerHTML = `
    <div class="flex min-h-72 items-center justify-center text-center">

      <div>

        <div class="text-5xl">
          🏗️
        </div>

        <p class="mt-4 text-xl font-black text-blue-950">
          Módulo ${modulo}
        </p>

        <p class="mt-2 text-sm text-slate-500">
          Este espacio se encuentra en construcción.
        </p>

      </div>

    </div>
  `;

}

// ======================================================
// ESTADÍSTICAS — CONSOLIDACIÓN DE SERVICIOS
// ======================================================

async function cargarEstadisticas() {

  const contenedor =
    document.getElementById(
      "estadisticasContenido"
    );

  if (!contenedor) {
    return;
  }


  try {

    const datosUsuarioActual =
  obtenerDatosUsuario();

const rolActual =
  datosUsuarioActual?.rol || "";

const puedeEditarPredicador =
  rolActual === "admin" ||
  rolActual === "superadmin";

    // ====================================================
    // UTILIDAD NUMÉRICA
    // ====================================================

    const numero =
      (valor) => {

        const resultado =
          Number(valor);

        return Number.isFinite(resultado)
          ? resultado
          : 0;

      };


    // ====================================================
    // PERÍODO OFICIAL DEL REPORTE SEMANAL
    // Domingo anterior a la presentación -> viernes.
    // El sábado queda fuera del período oficial.
    // El dashboard y las programaciones NO se modifican.
    // ====================================================
    const hoy = new Date();
    hoy.setHours(12, 0, 0, 0);
    hoy.setDate(hoy.getDate() + desplazamientoSemanas * 7);

    const domingoInicio = new Date(hoy);
    const diasDesdeDomingo = hoy.getDay() === 0 ? 7 : hoy.getDay();
    domingoInicio.setDate(hoy.getDate() - diasDesdeDomingo);
    domingoInicio.setHours(0, 0, 0, 0);

    const viernesFin = new Date(domingoInicio);
    viernesFin.setDate(domingoInicio.getDate() + 5);
    viernesFin.setHours(23, 59, 59, 999);

    const convertirFecha = (fecha) => {
      const anio = fecha.getFullYear();
      const mes = String(fecha.getMonth() + 1).padStart(2, "0");
      const dia = String(fecha.getDate()).padStart(2, "0");
      return `${anio}-${mes}-${dia}`;
    };

    const fechaInicio = convertirFecha(domingoInicio);
    const fechaFin = convertirFecha(viernesFin);

    // El domingo se presenta el reporte de la semana anterior,
    // pero los servicios del domingo actual deben poder consultarse
    // y copiarse tan pronto como estén completos.
    // Esto NO agrega los servicios nuevos al consolidado semanal anterior.
    const mostrarServiciosDomingoActual =
      desplazamientoSemanas === 0 && hoy.getDay() === 0;
    const fechaDomingoActual = convertirFecha(hoy);

    const snapshotDatosServicios =
      await getDocs(
        collection(
          db,
          "datosServicios"
        )
      );

    const datosServicios =
      snapshotDatosServicios.docs.map(
        (documento) => ({
          id: documento.id,
          ...documento.data()
        })
      );

// ====================================================
// CATÁLOGO DE PREDICADORES
// ====================================================

const snapshotPredicadores =
  await getDocs(
    collection(
      db,
      "predicadores"
    )
  );

const catalogoPredicadores =
  snapshotPredicadores.docs
    .map(
      (documento) =>
        String(
          documento.data().nombre || ""
        ).trim()
    )
    .filter(Boolean);


// ====================================================
// HISTORIAL + CATÁLOGO
// ====================================================

const predicadoresDisponibles =
  [
    ...new Set(
      [
        ...catalogoPredicadores,

        ...datosServicios
          .map(
            (item) =>
              String(
                item.predicador || ""
              ).trim()
          )
          .filter(Boolean)
      ]
    )
  ]
    .sort(
      (a, b) =>
        a.localeCompare(
          b,
          "es",
          {
            sensitivity: "base"
          }
        )
    );

    
    // ====================================================
    // FECHA HUMANA
    // ====================================================

    const formatearFecha =
      (fechaTexto) => {

        if (!fechaTexto) {
          return "";
        }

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


    // ====================================================
    // LEER REPORTES
    // ====================================================

    const snapshot =
      await getDocs(
        collection(
          db,
          "reportes"
        )
      );


    const reportes =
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
            (
              (reporte.fecha >= fechaInicio && reporte.fecha <= fechaFin) ||
              (mostrarServiciosDomingoActual && reporte.fecha === fechaDomingoActual)
            )
        );

      // ====================================================
      // LEER PROGRAMACIONES — NOMBRE DE EVENTOS ESPECIALES
      // ====================================================
      
      const snapshotProgramaciones =
        await getDocs(
          collection(
            db,
            "programaciones"
          )
        );
      
      const programacionesEstadisticas =
        snapshotProgramaciones.docs.map(
          (documento) => ({
            id: documento.id,
            ...documento.data()
          })
        );
    
    // ====================================================
    // AGRUPAR POR SERVICIO
    //
    // Un servicio queda identificado por:
    // fecha + servicio
    // ====================================================

    const servicios = {};


    reportes.forEach(
      (reporte) => {

        const clave =
          `${reporte.fecha}|${reporte.servicio}`;

    if (!servicios[clave]) {
    
      const programacionServicio =
        programacionesEstadisticas.find(
          (programacion) =>
            programacion.fecha === reporte.fecha &&
            programacion.servicio === reporte.servicio
        );
    
      servicios[clave] = {
    
        fecha:
          reporte.fecha,
    
        servicio:
          reporte.servicio,
    
        nombreEvento:
          reporte.servicio === "especial"
            ? programacionServicio?.nombreEvento || "Evento especial"
            : "",
    
        reportes: {}
    
      };
    
    }


        servicios[clave]
          .reportes[
            reporte.ministerio
          ] = reporte;

      }
    );


    // ====================================================
    // CONSOLIDAR SERVICIOS
    // ====================================================

    const consolidados =
      Object.values(servicios)
        .map(
          (grupo) => {

            const acomodacion =
              grupo.reportes
                .acomodacion;

            const seguridad =
              grupo.reportes
                .seguridad;

            const comunicaciones =
              grupo.reportes
                .comunicaciones;


            // ==============================================
            // SOLO CONSOLIDAR CUANDO ESTÁN LOS 3 REPORTES
            // ==============================================

            const completo =
              Boolean(
                acomodacion &&
                seguridad &&
                comunicaciones
              );


            if (!completo) {

              return {
                ...grupo,
                completo:
                  false
              };

            }


            // ==============================================
            // ACOMODACIÓN
            // ==============================================

            const hombres =
              numero(
                acomodacion
                  ?.totales
                  ?.hombres
              );

            const mujeres =
              numero(
                acomodacion
                  ?.totales
                  ?.mujeres
              );

            const jovenes =
              numero(
                acomodacion
                  ?.totales
                  ?.jovenes
              );

            const primeraVez =
              numero(
                acomodacion
                  ?.totales
                  ?.primeraVez
              );

            const servidoresAcomodacion =
              numero(
                acomodacion
                  ?.totales
                  ?.servidores
              );


            // ==============================================
            // SEGURIDAD
            // ==============================================

            const ninos =
              numero(
                seguridad
                  ?.totales
                  ?.ninos ??
                seguridad
                  ?.datos
                  ?.ninos
              );


            const servidoresSeguridad =
              numero(
                seguridad
                  ?.totales
                  ?.totalServidores
              ) ||
              (
                numero(
                  seguridad
                    ?.totales
                    ?.parqueo ??
                  seguridad
                    ?.datos
                    ?.parqueo
                ) +

                numero(
                  seguridad
                    ?.totales
                    ?.seguridad ??
                  seguridad
                    ?.datos
                    ?.seguridad
                ) +

                numero(
                  seguridad
                    ?.totales
                    ?.escuelaBiblica ??
                  seguridad
                    ?.datos
                    ?.escuelaBiblica
                )
              );


            // ==============================================
            // COMUNICACIONES
            //
            // Compatible con estructura nueva y anterior.
            // ==============================================

            const youtube =
              numero(
                comunicaciones
                  ?.datos
                  ?.youtube ??
                comunicaciones
                  ?.totales
                  ?.youtube ??
                comunicaciones
                  ?.youtube
              );


            const facebook =
              numero(
                comunicaciones
                  ?.datos
                  ?.facebook ??
                comunicaciones
                  ?.totales
                  ?.facebook ??
                comunicaciones
                  ?.facebook
              );


            const servidoresComunicaciones =
              numero(
                comunicaciones
                  ?.datos
                  ?.servidores ??
                comunicaciones
                  ?.totales
                  ?.servidores ??
                comunicaciones
                  ?.servidores
              );


            // ==============================================
            // TOTAL SERVIDORES
            // ==============================================

            const servidores =
              servidoresAcomodacion +
              servidoresSeguridad +
              servidoresComunicaciones;


            // ==============================================
            // TOTAL PRESENCIAL
            //
            // Primera Vez es adicional.
            // ==============================================

            const totalPresencial =
              hombres +
              mujeres +
              jovenes +
              ninos +
              servidores +
              primeraVez;


            // ==============================================
            // TOTAL ONLINE
            // ==============================================

            const totalOnline =
              youtube +
              facebook;


            // ==============================================
            // IMPACTO TOTAL
            // ==============================================

            const impactoTotal =
              totalPresencial +
              totalOnline;


            return {

              ...grupo,

              completo:
                true,

          predicador:
          datosServicios.find(
          (item) =>
          item.fecha === grupo.fecha &&
          item.servicio === grupo.servicio
          )?.predicador || "",
              
              hombres,
              mujeres,
              jovenes,
              ninos,

              servidoresAcomodacion,
              servidoresSeguridad,
              servidoresComunicaciones,
              servidores,

              primeraVez,

              totalPresencial,

              youtube,
              facebook,
              totalOnline,

              impactoTotal

            };

          }
        )
        .sort(
          (a, b) =>
            a.fecha.localeCompare(
              b.fecha
            )
        );


    // ====================================================
// NAVEGACIÓN SEMANAL — SIEMPRE VISIBLE
// ====================================================

const htmlNavegacionSemanal = `
  <div
    class="mb-4 grid grid-cols-3 gap-2"
  >

    <button
      type="button"
      id="btnEstadisticasSemanaAnterior"
      class="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-blue-950 shadow-sm transition hover:bg-blue-50"
    >
      ⬅️ Semana anterior
    </button>

    <button
      type="button"
      id="btnEstadisticasSemanaActual"
      class="rounded-2xl bg-blue-950 px-4 py-3 text-sm font-black text-white shadow-sm transition hover:bg-blue-900"
    >
      📅 Esta semana
    </button>

    <button
      type="button"
      id="btnEstadisticasSemanaSiguiente"
      ${
        desplazamientoSemanas >= 0
          ? "disabled"
          : ""
      }
      class="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-blue-950 shadow-sm transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
    >
      Semana siguiente ➡️
    </button>

  </div>
`;
// ====================================================
// CONSOLIDADO SEMANAL
// ====================================================

// El consolidado semanal incluye SOLAMENTE domingo a viernes
// del periodo oficial. Los servicios del domingo de presentación
// pueden verse y copiarse, pero NO se suman a este reporte.
const serviciosCompletos =
  consolidados.filter(
    (servicio) =>
      servicio.completo &&
      servicio.fecha >= fechaInicio &&
      servicio.fecha <= fechaFin
  );

const resumenSemanal =
  serviciosCompletos.reduce(
    (total, servicio) => {

      total.hombres +=
        numero(servicio.hombres);

      total.mujeres +=
        numero(servicio.mujeres);

      total.jovenes +=
        numero(servicio.jovenes);

      total.ninos +=
        numero(servicio.ninos);

      total.servidores +=
        numero(servicio.servidores);

      total.primeraVez +=
        numero(servicio.primeraVez);

      total.totalPresencial +=
        numero(servicio.totalPresencial);

      total.youtube +=
        numero(servicio.youtube);

      total.facebook +=
        numero(servicio.facebook);

      total.totalOnline +=
        numero(servicio.totalOnline);

      total.impactoTotal +=
        numero(servicio.impactoTotal);

      return total;

    },
    {
      hombres: 0,
      mujeres: 0,
      jovenes: 0,
      ninos: 0,
      servidores: 0,
      primeraVez: 0,
      totalPresencial: 0,
      youtube: 0,
      facebook: 0,
      totalOnline: 0,
      impactoTotal: 0
    }
  );

const mayorAsistencia =
  serviciosCompletos.length > 0
    ? serviciosCompletos.reduce(
        (mayor, servicio) =>
          servicio.totalPresencial >
          mayor.totalPresencial
            ? servicio
            : mayor
      )
    : null;
    
    
    // ====================================================
    // NOMBRES DE SERVICIOS
    // ====================================================

    const nombresServicios = {

      martes:
        "Martes · 7:00 p. m.",

      jueves:
        "Jueves · 7:00 p. m.",

      domingo8:
        "Domingo · 8:00 a. m.",

      domingo10:
        "Domingo · 10:00 a. m."

    };


    // ====================================================
    // CREAR TARJETAS
    // ====================================================

    const htmlServicios =
      consolidados
        .map(
          (servicio) => {

            if (!servicio.completo) {

              const recibidos =
                Object.keys(
                  servicio.reportes
                ).length;


              return `
                <article
                  class="rounded-3xl border border-amber-200 bg-amber-50 p-6"
                >

                  <p
                    class="text-xs font-bold uppercase tracking-wider text-amber-700"
                  >
                    ${formatearFecha(servicio.fecha)}
                  </p>

                  <h3 class="mt-1 text-2xl font-black">
                    ${
                      servicio.servicio === "especial"
                        ? servicio.nombreEvento || "Evento especial"
                        : nombresServicios[servicio.servicio] || servicio.servicio
                    }
                  </h3>


                  <div class="mt-5">

                    <p class="font-bold text-amber-800">
                      ⏳ Estadística pendiente
                    </p>

                    <p class="mt-1 text-sm text-amber-700">
                      ${recibidos} de 3 reportes recibidos.
                    </p>

                  </div>

                </article>
              `;

            }


            return `
              <article
                class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
              >

                <div
                  class="bg-gradient-to-r from-blue-950 via-blue-900 to-cyan-700 p-6 text-white"
                >

                  <p
                    class="text-xs font-bold uppercase tracking-wider text-cyan-200"
                  >
                    ${formatearFecha(servicio.fecha)}
                  </p>

                  <h3
                    class="mt-1 text-2xl font-black"
                  >
                    ${
                   servicio.servicio === "especial"
                    ? servicio.nombreEvento || "Evento especial"
                    : nombresServicios[servicio.servicio] || servicio.servicio
                                      }
                  </h3>

                  <p
                    class="mt-2 text-sm text-blue-100"
                  >
                    ✅ 3 de 3 reportes consolidados
                  </p>

                </div>


                <div class="p-6">
                                  <!-- DATOS DEL SERVICIO / PREDICADOR -->

                  <div
                    class="mb-6 rounded-2xl border border-blue-100 bg-blue-50 p-5"
                  >

                    <p
                      class="text-xs font-black uppercase tracking-wider text-blue-700"
                    >
                      🎙️ Datos del servicio
                    </p>

                    ${
                      puedeEditarPredicador
                        ? `
                          <div class="mt-4">

                            <label
                              class="text-sm font-bold text-blue-950"
                            >
                              Predicador
                            </label>

                            <div
                              class="mt-2 flex flex-col gap-3 sm:flex-row"
                            >

                              <input
                                type="text"
                                class="inputPredicador w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-cyan-500"
                                value="${servicio.predicador || ""}"
                                list="predicadores-${servicio.fecha}-${servicio.servicio}"
                                data-fecha="${servicio.fecha}"
                                data-servicio="${servicio.servicio}"
                                placeholder="Escribe o selecciona un predicador"
                                autocomplete="off"
                              >

                              <button
                                type="button"
                                class="btnGuardarPredicador rounded-xl bg-blue-950 px-5 py-3 font-black text-white transition hover:bg-blue-900"
                                data-fecha="${servicio.fecha}"
                                data-servicio="${servicio.servicio}"
                              >
                                💾 Guardar
                              </button>

                            </div>

                            <datalist
                              id="predicadores-${servicio.fecha}-${servicio.servicio}"
                            >
                              ${
                                predicadoresDisponibles
                                  .map(
                                    (nombre) =>
                                      `<option value="${nombre}"></option>`
                                  )
                                  .join("")
                              }
                            </datalist>

                          </div>
                        `
                        : `
                          <p class="mt-3 text-lg font-black text-blue-950">
                            ${
                              servicio.predicador ||
                              "Predicador pendiente"
                            }
                          </p>
                        `
                    }

                  </div>


                  <!-- PRESENCIAL -->

                                   <p
                    class="text-xs font-black uppercase tracking-wider text-cyan-600"
                  >
                    Asistencia presencial
                  </p>


                  <div
                    class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
                  >

                    <div
                      class="rounded-2xl bg-slate-50 p-4"
                    >
                      <p class="text-sm text-slate-500">
                        👨🏻 Hombres
                      </p>

                      <p class="mt-1 text-2xl font-black text-blue-950">
                        ${servicio.hombres}
                      </p>
                    </div>


                    <div
                      class="rounded-2xl bg-slate-50 p-4"
                    >
                      <p class="text-sm text-slate-500">
                        👩🏻 Mujeres
                      </p>

                      <p class="mt-1 text-2xl font-black text-blue-950">
                        ${servicio.mujeres}
                      </p>
                    </div>


                    <div
                      class="rounded-2xl bg-slate-50 p-4"
                    >
                      <p class="text-sm text-slate-500">
                        👦🏻 Jóvenes
                      </p>

                      <p class="mt-1 text-2xl font-black text-blue-950">
                        ${servicio.jovenes}
                      </p>
                    </div>


                    <div
                      class="rounded-2xl bg-slate-50 p-4"
                    >
                      <p class="text-sm text-slate-500">
                        👶🏻 Niños
                      </p>

                      <p class="mt-1 text-2xl font-black text-blue-950">
                        ${servicio.ninos}
                      </p>
                    </div>


                    <div
                      class="rounded-2xl bg-slate-50 p-4"
                    >
                      <p class="text-sm text-slate-500">
                        👏🏻 Servidores
                      </p>

                      <p class="mt-1 text-2xl font-black text-blue-950">
                        ${servicio.servidores}
                      </p>
                    </div>


                    <div
                      class="rounded-2xl bg-cyan-50 p-4"
                    >
                      <p class="text-sm text-cyan-700">
                        ✨ Primera vez
                      </p>

                      <p class="mt-1 text-2xl font-black text-cyan-800">
                        ${servicio.primeraVez}
                      </p>
                    </div>

                  </div>


                  <!-- DESGLOSE SERVIDORES -->

                  <div
                    class="mt-5 rounded-2xl border border-slate-200 p-5"
                  >

                    <p class="font-black text-blue-950">
                      🤝 Desglose de servidores
                    </p>


                    <div
                      class="mt-4 grid gap-3 sm:grid-cols-3"
                    >

                      <div>
                        <p class="text-xs text-slate-500">
                          Acomodación
                        </p>

                        <p class="mt-1 font-black text-blue-950">
                          ${servicio.servidoresAcomodacion}
                        </p>
                      </div>


                      <div>
                        <p class="text-xs text-slate-500">
                          Seguridad
                        </p>

                        <p class="mt-1 font-black text-blue-950">
                          ${servicio.servidoresSeguridad}
                        </p>
                      </div>


                      <div>
                        <p class="text-xs text-slate-500">
                          Comunicaciones
                        </p>

                        <p class="mt-1 font-black text-blue-950">
                          ${servicio.servidoresComunicaciones}
                        </p>
                      </div>

                    </div>

                  </div>


                  <!-- TOTAL PRESENCIAL -->

                  <div
                    class="mt-5 rounded-2xl bg-blue-950 p-5 text-white"
                  >

                    <p class="text-sm font-semibold text-blue-200">
                      Total Presencial
                    </p>

                    <p class="mt-1 text-4xl font-black">
                      ${servicio.totalPresencial}
                    </p>

                  </div>


                  <!-- ONLINE -->

                  <div class="mt-7">

                    <p
                      class="text-xs font-black uppercase tracking-wider text-cyan-600"
                    >
                      Audiencia en línea
                    </p>


                    <div
                      class="mt-4 grid gap-3 sm:grid-cols-3"
                    >

                      <div
                        class="rounded-2xl bg-slate-50 p-4"
                      >
                        <p class="text-sm text-slate-500">
                          ▶️ YouTube
                        </p>

                        <p class="mt-1 text-2xl font-black text-blue-950">
                          ${servicio.youtube}
                        </p>
                      </div>


                      <div
                        class="rounded-2xl bg-slate-50 p-4"
                      >
                        <p class="text-sm text-slate-500">
                          📘 Facebook
                        </p>

                        <p class="mt-1 text-2xl font-black text-blue-950">
                          ${servicio.facebook}
                        </p>
                      </div>


                      <div
                        class="rounded-2xl bg-cyan-50 p-4"
                      >
                        <p class="text-sm text-cyan-700">
                          🌐 Total Online
                        </p>

                        <p class="mt-1 text-2xl font-black text-cyan-800">
                          ${servicio.totalOnline}
                        </p>
                      </div>

                    </div>

                  </div>


                  <!-- IMPACTO TOTAL -->

                  <div
                    class="mt-6 rounded-2xl bg-green-50 p-6 text-center ring-1 ring-green-200"
                  >

                    <p
                      class="text-sm font-black uppercase tracking-wider text-green-700"
                    >
                      🔥 Impacto Total
                    </p>

                    <p
                      class="mt-2 text-5xl font-black text-green-800"
                    >
                      ${servicio.impactoTotal}
                    </p>

                    <p class="mt-2 text-xs text-green-700">
                      Presencial + Online
                    </p>

                  </div>

<!-- WHATSAPP / COPIAR RESUMEN -->

<div class="mt-5">

  <button
    type="button"
    class="btnCopiarResumen w-full rounded-2xl bg-green-600 px-5 py-4 font-black text-white shadow-sm transition hover:bg-green-700"
    data-fecha="${servicio.fecha}"
    data-servicio="${servicio.servicio}"
  >
    📋 Copiar resumen para WhatsApp
  </button>

</div>

${
  puedeEditarPredicador
    ? `
      <!-- GOOGLE SHEETS / SINCRONIZAR -->

      <div class="mt-3">

        <button
          type="button"
          class="btnSincronizarEstadisticas w-full rounded-2xl bg-cyan-600 px-5 py-4 font-black text-white shadow-sm transition hover:bg-cyan-700"
          data-fecha="${servicio.fecha}"
          data-servicio="${servicio.servicio}"
        >
          ☁️ Sincronizar con Estadísticas
        </button>

      </div>
    `
    : ""
}

                </div>

              </article>
            `;

          }
        )
        .join("");

// ====================================================
// TARJETA — CONSOLIDADO SEMANAL
// ====================================================

const nombreMayorAsistencia =
  mayorAsistencia
    ? (
        mayorAsistencia.servicio === "especial"
          ? mayorAsistencia.nombreEvento ||
            "Evento especial"
          : nombresServicios[
              mayorAsistencia.servicio
            ] ||
            mayorAsistencia.servicio
      )
    : "Sin datos";

const htmlResumenSemanal =
  serviciosCompletos.length > 0
    ? `
       <div
    class="overflow-hidden rounded-3xl border border-blue-200 bg-white shadow-sm"
  >
            
        <div
          class="bg-gradient-to-r from-blue-950 via-blue-900 to-cyan-700 p-6 text-white"
        >

          <p
            class="text-xs font-black uppercase tracking-wider text-cyan-200"
          >
            📊 Consolidado semanal
          </p>

          <h3
            class="mt-1 text-2xl font-black"
          >
            Semana del ${formatearFecha(fechaInicio)}
            al ${formatearFecha(fechaFin)}
          </h3>

          <p
            class="mt-2 text-sm text-blue-100"
          >
            ${serviciosCompletos.length}
            servicios completos consolidados
          </p>

        </div>

        <div class="p-6">

          <div
            class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >

            <div class="rounded-2xl bg-slate-50 p-4">
              <p class="text-sm text-slate-500">
                👨🏻 Hombres
              </p>
              <p class="mt-1 text-2xl font-black text-blue-950">
                ${resumenSemanal.hombres}
              </p>
            </div>

            <div class="rounded-2xl bg-slate-50 p-4">
              <p class="text-sm text-slate-500">
                👩🏻 Mujeres
              </p>
              <p class="mt-1 text-2xl font-black text-blue-950">
                ${resumenSemanal.mujeres}
              </p>
            </div>

            <div class="rounded-2xl bg-slate-50 p-4">
              <p class="text-sm text-slate-500">
                👦🏻 Jóvenes
              </p>
              <p class="mt-1 text-2xl font-black text-blue-950">
                ${resumenSemanal.jovenes}
              </p>
            </div>

            <div class="rounded-2xl bg-slate-50 p-4">
              <p class="text-sm text-slate-500">
                👶🏻 Niños
              </p>
              <p class="mt-1 text-2xl font-black text-blue-950">
                ${resumenSemanal.ninos}
              </p>
            </div>

            <div class="rounded-2xl bg-slate-50 p-4">
              <p class="text-sm text-slate-500">
                👏🏻 Servidores
              </p>
              <p class="mt-1 text-2xl font-black text-blue-950">
                ${resumenSemanal.servidores}
              </p>
            </div>

            <div class="rounded-2xl bg-cyan-50 p-4">
              <p class="text-sm text-cyan-700">
                ✨ Primera vez
              </p>
              <p class="mt-1 text-2xl font-black text-cyan-800">
                ${resumenSemanal.primeraVez}
              </p>
            </div>

          </div>

          <div
            class="mt-5 rounded-2xl bg-blue-950 p-5 text-white"
          >
            <p class="text-sm font-semibold text-blue-200">
              🏠 Total Presencial
            </p>

            <p class="mt-1 text-4xl font-black">
              ${resumenSemanal.totalPresencial}
            </p>
          </div>

          <div
            class="mt-5 grid gap-3 sm:grid-cols-3"
          >

            <div class="rounded-2xl bg-slate-50 p-4">
              <p class="text-sm text-slate-500">
                ▶️ YouTube
              </p>
              <p class="mt-1 text-2xl font-black text-blue-950">
                ${resumenSemanal.youtube}
              </p>
            </div>

            <div class="rounded-2xl bg-slate-50 p-4">
              <p class="text-sm text-slate-500">
                📘 Facebook
              </p>
              <p class="mt-1 text-2xl font-black text-blue-950">
                ${resumenSemanal.facebook}
              </p>
            </div>

            <div class="rounded-2xl bg-cyan-50 p-4">
              <p class="text-sm text-cyan-700">
                🌐 Total Online
              </p>
              <p class="mt-1 text-2xl font-black text-cyan-800">
                ${resumenSemanal.totalOnline}
              </p>
            </div>

          </div>

          <div
            class="mt-5 rounded-2xl bg-green-50 p-6 text-center ring-1 ring-green-200"
          >
            <p
              class="text-sm font-black uppercase tracking-wider text-green-700"
            >
              🔥 Impacto Total Semanal
            </p>

            <p
              class="mt-2 text-5xl font-black text-green-800"
            >
              ${resumenSemanal.impactoTotal}
            </p>
          </div>

          <div
            class="mt-5 rounded-2xl border border-slate-200 p-5"
          >
            <p class="text-sm font-semibold text-slate-500">
              🏆 Mayor asistencia presencial
            </p>

            <p class="mt-1 text-lg font-black text-blue-950">
              ${nombreMayorAsistencia}
            </p>

            <p class="mt-1 text-sm font-bold text-cyan-700">
              ${
                mayorAsistencia
                  ? mayorAsistencia.totalPresencial
                  : 0
              } personas
            </p>
          </div>

          <div class="mt-5">
          
            <button
              type="button"
              id="btnCopiarReporteSemanal"
              class="w-full rounded-2xl bg-green-600 px-5 py-4 font-black text-white shadow-sm transition hover:bg-green-700"
            >
              📋 Copiar reporte semanal
            </button>
          
          </div>
          
          <div class="mt-3">
          
            <button
              type="button"
              id="btnGenerarTarjetaSemanal"
              class="w-full rounded-2xl bg-blue-950 px-5 py-4 font-black text-white shadow-sm transition hover:bg-blue-900"
            >
              🖼️ Generar tarjeta semanal
            </button>
           </div>

          <div
            id="contenedorTarjetaSemanal"
            class="mt-6 hidden"
          ></div>

        </div>
       </div>
      
    `
    : "";

    // ====================================================
    // MOSTRAR RESULTADO
    // ====================================================

contenedor.innerHTML =
  htmlNavegacionSemanal +
  (
    serviciosCompletos.length > 0
      ? htmlResumenSemanal + htmlServicios
      : htmlServicios ||
        `
        <div
          class="flex min-h-52 items-center justify-center text-center"
        >

          <div>

            <div class="text-5xl">
              📊
            </div>

            <p class="mt-4 font-bold text-blue-950">
              Todavía no hay estadísticas disponibles.
            </p>

            <p class="mt-2 text-sm text-slate-500">
              Las estadísticas aparecerán cuando se reciban los reportes.
            </p>

          </div>

        </div>
      `
  );

    // ====================================================
// TARJETA INSTITUCIONAL — REPORTE SEMANAL
// ====================================================

const btnGenerarTarjetaSemanal =
  document.getElementById(
    "btnGenerarTarjetaSemanal"
  );

const contenedorTarjetaSemanal =
  document.getElementById(
    "contenedorTarjetaSemanal"
  );

btnGenerarTarjetaSemanal
  ?.addEventListener(
    "click",
    () => {

      if (!contenedorTarjetaSemanal) {
        return;
      }

      const nombreMayorAsistencia =
        mayorAsistencia
          ? (
              nombresServicios[
                mayorAsistencia.servicio
              ] ||
              mayorAsistencia.servicio
            )
          : "Sin datos";

      const totalMayorAsistencia =
        mayorAsistencia
          ? mayorAsistencia.totalPresencial
          : 0;

      // No exportar como definitivo un período con reportes incompletos.
      // La tarjeta incluye solo servicios con los tres reportes recibidos.
      const pendientesPeriodo = consolidados.filter(s => !s.completo);
      if (pendientesPeriodo.length > 0) {
        const continuar = window.confirm(
          `Hay ${pendientesPeriodo.length} servicio(s) con reportes incompletos. ` +
          "La tarjeta solo incluirá servicios consolidados. ¿Deseas generar una vista preliminar?"
        );
        if (!continuar) return;
      }

      const totalCalculadoPresencial =
        resumenSemanal.hombres + resumenSemanal.mujeres +
        resumenSemanal.jovenes + resumenSemanal.ninos +
        resumenSemanal.servidores + resumenSemanal.primeraVez;
      if (
        totalCalculadoPresencial !== resumenSemanal.totalPresencial ||
        resumenSemanal.youtube + resumenSemanal.facebook !== resumenSemanal.totalOnline ||
        resumenSemanal.totalPresencial + resumenSemanal.totalOnline !== resumenSemanal.impactoTotal
      ) {
        alert("Los totales no coinciden. Revisa los reportes antes de generar la tarjeta.");
        return;
      }

      const fechaCorta = (fechaTexto) => {
        const fecha = new Date(`${fechaTexto}T12:00:00`);
        return {
          dia: fecha.toLocaleDateString("es-SV", {day:"2-digit"}),
          mes: fecha.toLocaleDateString("es-SV", {month:"short"}).replace(".", "").toUpperCase()
        };
      };
      const escaparHTML = (valor) => String(valor ?? "")
        .replace(/&/g,"&amp;").replace(/</g,"&lt;")
        .replace(/>/g,"&gt;").replace(/"/g,"&quot;")
        .replace(/'/g,"&#39;");

      const tarjetasServicios = serviciosCompletos.map(servicio => {
        const fecha = fechaCorta(servicio.fecha);
        const nombre = servicio.servicio === "especial"
          ? (servicio.nombreEvento || "Evento especial")
          : (nombresServicios[servicio.servicio] || servicio.servicio);
        return `
          <div class="rounded-2xl border border-cyan-300/40 bg-blue-900/70 p-3 text-left">
            <div class="flex items-start gap-2 border-b border-white/20 pb-3">
              <div class="shrink-0 overflow-hidden rounded-lg bg-white text-center text-blue-950">
                <div class="bg-red-500 px-2 py-0.5 text-[10px] font-black text-white">${fecha.mes}</div>
                <div class="px-2 py-1 text-xl font-black">${fecha.dia}</div>
              </div>
              <div class="min-w-0">
                <p class="text-sm font-black leading-tight">${escaparHTML(nombre)}</p>
                <p class="mt-1 text-[11px] text-blue-200">${escaparHTML(servicio.predicador || "Predicador no registrado")}</p>
              </div>
            </div>
            <div class="mt-3 space-y-1.5 text-xs">
              <div class="flex justify-between"><span>🏠 Presencial</span><b>${servicio.totalPresencial}</b></div>
              <div class="flex justify-between"><span>🌐 Online</span><b>${servicio.totalOnline}</b></div>
              <div class="flex justify-between"><span>✨ Primera vez</span><b>${servicio.primeraVez}</b></div>
              <div class="mt-2 flex justify-between border-t border-white/20 pt-2 font-black text-cyan-300"><span>🔥 Impacto total</span><span>${servicio.impactoTotal}</span></div>
            </div>
          </div>`;
      }).join("");

      contenedorTarjetaSemanal.innerHTML = `
        <div id="tarjetaSemanalExportable"
             class="mx-auto max-w-3xl overflow-hidden rounded-[2rem] bg-blue-950 text-white shadow-2xl">
          <div class="bg-gradient-to-br from-blue-950 via-blue-900 to-cyan-700 px-6 py-8 text-center sm:px-10">
            <div class="flex items-center justify-center gap-5">
              <div class="shrink-0 border-r border-cyan-300/40 pr-5">
                <img src="images/logo-iglesia-la-red-2026.png" alt="Iglesia La RED" class="h-auto w-24">
              </div>
              <div class="text-left">
                <p class="text-base font-black uppercase tracking-[0.25em] text-cyan-200">IGLESIA LA RED</p>
                <h2 class="mt-1 text-3xl font-black leading-none">REPORTE SEMANAL</h2>
                <p class="mt-2 text-sm font-semibold text-blue-100">${formatearFecha(fechaInicio)} al ${formatearFecha(fechaFin)}</p>
              </div>
            </div>
            <div class="mt-5 inline-flex rounded-full bg-white/10 px-5 py-2 text-sm font-black">DONDE TODOS CABEMOS</div>
          </div>
          <div class="border-y border-white/10 bg-cyan-500/10 px-6 py-7 text-center">
            <p class="text-xs font-black uppercase tracking-[0.25em] text-cyan-300">IMPACTO TOTAL</p>
            <p class="mt-2 text-6xl font-black">${resumenSemanal.impactoTotal}</p>
            <p class="mt-2 text-sm text-blue-200">personas alcanzadas durante la semana</p>
          </div>
          <div class="grid grid-cols-3 gap-3 p-6">
            <div class="rounded-2xl bg-white/10 p-4 text-center"><p class="text-xs text-blue-200">🏠 Presencial</p><p class="mt-1 text-3xl font-black">${resumenSemanal.totalPresencial}</p></div>
            <div class="rounded-2xl bg-white/10 p-4 text-center"><p class="text-xs text-blue-200">🌐 Online</p><p class="mt-1 text-3xl font-black">${resumenSemanal.totalOnline}</p></div>
            <div class="rounded-2xl bg-cyan-400/15 p-4 text-center"><p class="text-xs text-cyan-200">✨ Primera vez</p><p class="mt-1 text-3xl font-black">${resumenSemanal.primeraVez}</p></div>
          </div>
          <div class="px-6 pb-6">
            <p class="mb-4 text-xs font-black uppercase tracking-[0.2em] text-cyan-300">DISTRIBUCIÓN DE ASISTENCIA</p>
            <div class="grid grid-cols-5 gap-3">
              ${[["👨🏻 Hombres",resumenSemanal.hombres],["👩🏻 Mujeres",resumenSemanal.mujeres],["👦🏻 Jóvenes",resumenSemanal.jovenes],["👶🏻 Niños",resumenSemanal.ninos],["👏🏻 Servidores",resumenSemanal.servidores]].map(([etiqueta,valor]) => `<div class="rounded-xl bg-white/10 p-3 text-center"><p class="text-xs text-blue-200">${etiqueta}</p><p class="mt-1 text-xl font-black">${valor}</p></div>`).join("")}
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3 px-6 pb-6">
            <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p class="text-xs font-black uppercase tracking-[0.2em] text-cyan-300">AUDIENCIA EN LÍNEA</p>
              <div class="mt-4 grid grid-cols-2 gap-4">
                <div><p class="text-sm text-blue-200">▶️ YouTube</p><p class="mt-1 text-2xl font-black">${resumenSemanal.youtube}</p></div>
                <div><p class="text-sm text-blue-200">📘 Facebook</p><p class="mt-1 text-2xl font-black">${resumenSemanal.facebook}</p></div>
              </div>
            </div>
            <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p class="text-xs font-black uppercase tracking-[0.2em] text-cyan-300">SERVICIOS CONSOLIDADOS</p>
              <div class="mt-3 flex items-center gap-4"><div class="text-3xl font-black">${serviciosCompletos.length}</div><div class="border-l border-white/30 pl-4"><p class="text-xs text-blue-200">🏆 Mayor asistencia</p><p class="text-sm font-black">${escaparHTML(nombreMayorAsistencia)}</p><p class="text-xs text-blue-200">${totalMayorAsistencia} personas</p></div></div>
            </div>
          </div>
          <div class="px-6 pb-8">
            <p class="mb-4 text-xs font-black uppercase tracking-[0.2em] text-cyan-300">ASISTENCIA POR SERVICIO</p>
            <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">${tarjetasServicios}</div>
          </div>
          ${pendientesPeriodo.length ? '<p class="px-6 pb-4 text-center text-sm font-bold text-amber-300">VISTA PRELIMINAR · Hay servicios pendientes de consolidar</p>' : ''}
          <div class="border-t border-white/10 px-6 py-5 text-center"><p class="text-xs font-black tracking-[0.25em] text-cyan-300">HAGEO 2:9</p></div>
        </div>
      `;

        const botonPNGAnterior =
        document.getElementById(
          "btnDescargarTarjetaSemanal"
        );

      if (botonPNGAnterior) {
        botonPNGAnterior.remove();
      }


      const btnDescargarTarjetaSemanal =
        document.createElement("button");

      btnDescargarTarjetaSemanal.type =
        "button";

      btnDescargarTarjetaSemanal.id =
        "btnDescargarTarjetaSemanal";

      btnDescargarTarjetaSemanal.className =
        "mx-auto mt-4 block w-full max-w-3xl rounded-2xl bg-cyan-600 px-5 py-4 font-black text-white shadow-sm transition hover:bg-cyan-700";

      btnDescargarTarjetaSemanal.innerHTML =
        "⬇️ Descargar tarjeta PNG";

      contenedorTarjetaSemanal
        .insertAdjacentElement(
          "afterend",
          btnDescargarTarjetaSemanal
        );

      btnDescargarTarjetaSemanal
        .addEventListener(
          "click",
          async () => {

            const tarjeta =
              document.getElementById(
                "tarjetaSemanalExportable"
              );

            if (!tarjeta) {
              console.error(
                "No se encontró la tarjeta semanal para exportar."
              );
              return;
            }

            try {

              btnDescargarTarjetaSemanal.disabled =
                true;

              btnDescargarTarjetaSemanal.innerHTML =
                "⏳ Generando PNG...";


              const canvas =
                await window.html2canvas(
                  tarjeta,
                  {
                    scale: 3,
                    backgroundColor: null,
                    useCORS: true,
                    logging: false,
              
                    windowWidth: 768,
              
                    onclone: (documentoClonado) => {
              
                      const tarjetaClonada =
                        documentoClonado.getElementById(
                          "tarjetaSemanalExportable"
                        );
              
                      if (tarjetaClonada) {
              
                        tarjetaClonada.style.width =
                          "768px";
              
                        tarjetaClonada.style.maxWidth =
                          "768px";
              
                      }
              
                    }
                  }
                );


              const enlace =
                document.createElement("a");

              enlace.download =
                `reporte-semanal-${fechaInicio}-al-${fechaFin}.png`;

              enlace.href =
                canvas.toDataURL(
                  "image/png"
                );

              enlace.click();


            } catch (error) {

              console.error(
                "Error al generar la tarjeta PNG:",
                error
              );

              alert(
                "No fue posible generar la imagen. Intenta nuevamente."
              );

            } finally {

              btnDescargarTarjetaSemanal.disabled =
                false;

              btnDescargarTarjetaSemanal.innerHTML =
                "⬇️ Descargar tarjeta PNG";

            }

          }
        );
      
      contenedorTarjetaSemanal
        .classList.remove(
          "hidden"
        );

      contenedorTarjetaSemanal
        .scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

    }
  );

// ====================================================
// ESTADÍSTICAS — NAVEGACIÓN SEMANAL
// ====================================================

const btnEstadisticasSemanaAnterior =
  document.getElementById(
    "btnEstadisticasSemanaAnterior"
  );

const btnEstadisticasSemanaActual =
  document.getElementById(
    "btnEstadisticasSemanaActual"
  );

const btnEstadisticasSemanaSiguiente =
  document.getElementById(
    "btnEstadisticasSemanaSiguiente"
  );

btnEstadisticasSemanaAnterior
  ?.addEventListener(
    "click",
    async () => {

      desplazamientoSemanas--;

      await cargarEstadisticas();

    }
  );

btnEstadisticasSemanaActual
  ?.addEventListener(
    "click",
    async () => {

      desplazamientoSemanas = 0;

      await cargarEstadisticas();

    }
  );

btnEstadisticasSemanaSiguiente
  ?.addEventListener(
    "click",
    async () => {

      if (
        desplazamientoSemanas >= 0
      ) {
        return;
      }

      desplazamientoSemanas++;

      await cargarEstadisticas();

    }
  );

// ====================================================
// WHATSAPP — COPIAR REPORTE SEMANAL
// ====================================================

const btnCopiarReporteSemanal =
  document.getElementById(
    "btnCopiarReporteSemanal"
  );

if (btnCopiarReporteSemanal) {

  btnCopiarReporteSemanal.addEventListener(
    "click",
    async () => {

      const reporteSemanal =
`📊 *REPORTE SEMANAL — IGLESIA LA RED*

📅 ${formatearFecha(fechaInicio)} al ${formatearFecha(fechaFin)}
⛪ Servicios consolidados: ${serviciosCompletos.length}

👨🏻 Hombres: ${resumenSemanal.hombres}
👩🏻 Mujeres: ${resumenSemanal.mujeres}
👦🏻 Jóvenes: ${resumenSemanal.jovenes}
👶🏻 Niños: ${resumenSemanal.ninos}
👏🏻 *Servidores: ${resumenSemanal.servidores}*

✨ *PRIMERA VEZ: ${resumenSemanal.primeraVez}*

🏠 *TOTAL PRESENCIAL: ${resumenSemanal.totalPresencial}*

▶️ YouTube: ${resumenSemanal.youtube}
📘 Facebook: ${resumenSemanal.facebook}
🌐 *TOTAL ONLINE: ${resumenSemanal.totalOnline}*

🔥 *IMPACTO TOTAL: ${resumenSemanal.impactoTotal}*

🏆 *Mayor asistencia presencial:*
${nombreMayorAsistencia} — ${
  mayorAsistencia
    ? mayorAsistencia.totalPresencial
    : 0
} personas`;

      try {

        await navigator.clipboard.writeText(
          reporteSemanal
        );

        const textoOriginal =
          btnCopiarReporteSemanal.textContent;

        btnCopiarReporteSemanal.textContent =
          "✅ Reporte semanal copiado";

        btnCopiarReporteSemanal.classList.remove(
          "bg-green-600",
          "hover:bg-green-700"
        );

        btnCopiarReporteSemanal.classList.add(
          "bg-blue-700"
        );

        setTimeout(
          () => {

            btnCopiarReporteSemanal.textContent =
              textoOriginal;

            btnCopiarReporteSemanal.classList.remove(
              "bg-blue-700"
            );

            btnCopiarReporteSemanal.classList.add(
              "bg-green-600",
              "hover:bg-green-700"
            );

          },
          1800
        );

      } catch (error) {

        console.error(
          "Error al copiar reporte semanal:",
          error
        );

        alert(
          "No fue posible copiar el reporte semanal."
        );

      }

    }
  );

}
    
    // ====================================================
    // WHATSAPP — COPIAR RESUMEN
    // ====================================================

    contenedor
      .querySelectorAll(".btnCopiarResumen")
      .forEach((boton) => {

    boton.addEventListener(
      "click",
      async () => {

        const fecha =
          boton.dataset.fecha;

        const servicioId =
          boton.dataset.servicio;

        const servicio =
          consolidados.find(
            (item) =>
              item.fecha === fecha &&
              item.servicio === servicioId
          );

        if (!servicio || !servicio.completo) {
          return;
        }

        const nombreServicio =
          servicio.servicio === "especial"
            ? servicio.nombreEvento || "Evento especial"
            : nombresServicios[servicio.servicio] ||
              servicio.servicio;
        
        const resumen = `📊 *ESTADÍSTICAS IGLESIA LA RED*
        
        📅 ${formatearFecha(servicio.fecha)}
        ⛪ ${nombreServicio}
        🎙️ *Predicador: ${servicio.predicador || "Pendiente"}*
        
        👨🏻 Hombres: ${servicio.hombres}
        👩🏻 Mujeres: ${servicio.mujeres}
        👦🏻 Jóvenes: ${servicio.jovenes}
        👶🏻 Niños: ${servicio.ninos}
        👏🏻 *Servidores: ${servicio.servidores}*
        
        ✨ *PRIMERA VEZ: ${servicio.primeraVez}*
        
        🏠 *Total Presencial: ${servicio.totalPresencial}*
        
        ▶️ YouTube: ${servicio.youtube}
        📘 Facebook: ${servicio.facebook}
        🌐 *Total Online: ${servicio.totalOnline}*
        
        🔥 *IMPACTO TOTAL: ${servicio.impactoTotal}*`;

        try {

          await navigator.clipboard.writeText(
            resumen
          );

          const textoOriginal =
            boton.textContent;

          boton.textContent =
            "✅ Resumen copiado";

          boton.classList.remove(
            "bg-green-600",
            "hover:bg-green-700"
          );

          boton.classList.add(
            "bg-blue-700"
          );

          setTimeout(
            () => {

              boton.textContent =
                textoOriginal;

              boton.classList.remove(
                "bg-blue-700"
              );

              boton.classList.add(
                "bg-green-600",
                "hover:bg-green-700"
              );

            },
            1800
          );

        } catch (error) {

          console.error(
            "Error al copiar resumen:",
            error
          );

          alert(
            "No fue posible copiar el resumen."
          );

        }

      }
    );

  });

// ====================================================
// GOOGLE SHEETS — SINCRONIZAR ESTADÍSTICAS
// ====================================================

contenedor
  .querySelectorAll(".btnSincronizarEstadisticas")
  .forEach((boton) => {

    boton.addEventListener(
      "click",
      async () => {

        const fecha =
          boton.dataset.fecha;

        const servicioId =
          boton.dataset.servicio;

        const servicio =
          consolidados.find(
            (item) =>
              item.fecha === fecha &&
              item.servicio === servicioId
          );

        if (!servicio || !servicio.completo) {
          return;
        }

        const textoOriginal =
          boton.textContent;

        try {

          boton.disabled =
            true;

          boton.textContent =
            "⏳ Sincronizando...";

          const respuesta =
        await fetch(
          "https://red-stats-bridge.iglesialared3.workers.dev/",
              {
                method:
                  "POST",

                headers: {
                  "Content-Type":
                    "application/json"
                },

                body:
                  JSON.stringify({
                    fecha:
                      servicio.fecha,

                    servicio:
                      servicio.servicio,
                    
                    nombreEvento:
                      servicio.nombreEvento || "",
                    
                    ninos:
                      servicio.ninos,

                    jovenes:
                      servicio.jovenes,

                    mujeres:
                      servicio.mujeres,

                    hombres:
                      servicio.hombres,

                    servidores:
                      servicio.servidores,

                    youtube:
                      servicio.youtube,

                    facebook:
                      servicio.facebook,

                    primeraVez:
                      servicio.primeraVez,

                    predicador:
                      servicio.predicador || ""
                  })
              }
            );

          const resultado =
            await respuesta.json();

          if (
            !respuesta.ok ||
            !resultado.ok
          ) {

            throw new Error(
              resultado.error ||
              "La sincronización no fue aceptada."
            );

          }

          boton.textContent =
            resultado.accion === "creado"
              ? "✅ Registro creado"
              : "✅ Registro actualizado";

          boton.classList.remove(
            "bg-cyan-600",
            "hover:bg-cyan-700"
          );

          boton.classList.add(
            "bg-green-600"
          );

          console.log(
            "RED Stats | Sincronización:",
            resultado
          );

          setTimeout(
            () => {

              boton.disabled =
                false;

              boton.textContent =
                textoOriginal;

              boton.classList.remove(
                "bg-green-600"
              );

              boton.classList.add(
                "bg-cyan-600",
                "hover:bg-cyan-700"
              );

            },
            2500
          );

        } catch (error) {

          console.error(
            "Error al sincronizar estadísticas:",
            error
          );

          boton.disabled =
            false;

          boton.textContent =
            textoOriginal;

          alert(
            `No fue posible sincronizar las estadísticas.\n\n${error.message}`
          );

        }

      }
    );

  });
    
// ====================================================
// PREDICADOR — GUARDAR DATOS DEL SERVICIO
// ====================================================

contenedor
  .querySelectorAll(".btnGuardarPredicador")
  .forEach((boton) => {

    boton.addEventListener(
      "click",
      async () => {

        const fecha =
          boton.dataset.fecha;

        const servicio =
          boton.dataset.servicio;

        const input =
          contenedor.querySelector(
            `.inputPredicador[data-fecha="${fecha}"][data-servicio="${servicio}"]`
          );

        const predicador =
          String(
            input?.value || ""
          ).trim();

        if (!predicador) {

          alert(
            "Escribe o selecciona el nombre del predicador."
          );

          input?.focus();

          return;
        }

        const idDocumento =
          `${fecha}_${servicio}`;

        const textoOriginal =
          boton.textContent;

        try {

          boton.disabled =
            true;

          boton.textContent =
            "⏳ Guardando...";

          await setDoc(
            doc(
              db,
              "datosServicios",
              idDocumento
            ),
            {
              fecha,
              servicio,
              predicador,
              actualizadoEn:
                serverTimestamp()
            },
            {
              merge: true
            }
          );

// ====================================================
// PREDICADOR — AGREGAR AL CATÁLOGO AUTOMÁTICAMENTE
// ====================================================

const idPredicador =
  predicador
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

await setDoc(
  doc(
    db,
    "predicadores",
    idPredicador
  ),
  {
    nombre: predicador
  },
  {
    merge: true
  }
);
          
          boton.textContent =
            "✅ Guardado";

          boton.classList.remove(
            "bg-blue-950",
            "hover:bg-blue-900"
          );

          boton.classList.add(
            "bg-green-600"
          );

          setTimeout(
            async () => {

              await cargarEstadisticas();

            },
            700
          );

        } catch (error) {

          console.error(
            "Error al guardar predicador:",
            error
          );

          boton.disabled =
            false;

          boton.textContent =
            textoOriginal;

          alert(
            "No fue posible guardar el predicador."
          );

        }

      }
    );

  });
    
    console.log(
      "RED Stats | Estadísticas:",
      consolidados
    );


  } catch (error) {

    console.error(
      "Error al cargar estadísticas:",
      error
    );


    contenedor.innerHTML = `
      <div class="py-12 text-center">

        <div class="text-5xl">
          ⚠️
        </div>

        <p class="mt-4 font-bold text-red-700">
          No fue posible cargar las estadísticas.
        </p>

        <p class="mt-2 text-sm text-slate-500">
          Revisa la consola para obtener más información.
        </p>

      </div>
    `;

  }

}

// ======================================================
// EVENTOS DE PROGRAMACIONES
// ======================================================

async function configurarEventosProgramaciones() {

  const btnNuevaProgramacion =
    document.getElementById("btnNuevaProgramacion");

  const modalNuevaProgramacion =
    document.getElementById("modalNuevaProgramacion");

  const btnCerrarModalProgramacion =
    document.getElementById("btnCerrarModalProgramacion");

  const btnCancelarProgramacion =
    document.getElementById("btnCancelarProgramacion");

  const formNuevaProgramacion =
    document.getElementById("formNuevaProgramacion");

  const fechaInput =
    document.getElementById("fechaProgramacion");

  const horaInput =
    document.getElementById("horaProgramacion");

  const servicioSelect =
    document.getElementById("servicioProgramacion");

  const contenedorEventoEspecial =
    document.getElementById("contenedorEventoEspecial"
    );

  const nombreEventoInput =
    document.getElementById("nombreEventoProgramacion"
    );
  
  const ministerioSelect =
    document.getElementById("ministerioProgramacion");

  const listaProgramaciones =
    document.getElementById("listaProgramaciones");

  const botonGuardar =
    formNuevaProgramacion?.querySelector(
      'button[type="submit"]'
    );
  
  const responsableInput =
    document.getElementById("responsableProgramacion");

  const responsableId =
    document.getElementById("responsableId");

  const resultadosResponsable =
    document.getElementById("resultadosResponsable");

  const suplenteInput =
    document.getElementById("suplenteProgramacion");

  const suplenteId =
    document.getElementById("suplenteId");

  const resultadosSuplente =
    document.getElementById("resultadosSuplente");


  let servidores = [];


  // ====================================================
  // NORMALIZAR TEXTO
  // ====================================================

  function normalizarTexto(texto) {

    return String(texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  }


  // ====================================================
  // CARGAR SERVIDORES DESDE FIRESTORE
  // ====================================================

  async function cargarServidores() {

    try {

      const resultado =
        await getDocs(collection(db, "servidores"));

      servidores = resultado.docs
        .map((documento) => {

          const datos = documento.data();

          return {
            id: documento.id,
            nombre: datos.nombre || "Sin nombre",
            ministerio:
              datos.ministerioPrincipal ||
              datos.ministerios ||
              "Sin ministerio",
            telefono: datos.telefono || ""
          };

        })
        .sort((a, b) =>
          a.nombre.localeCompare(
            b.nombre,
            "es",
            { sensitivity: "base" }
          )
        );

      console.log(
        `${servidores.length} servidores cargados.`
      );

    } catch (error) {

      console.error(
        "Error al cargar servidores:",
        error
      );

      alert(
        "No fue posible cargar la lista de servidores."
      );

    }

  }


  // ====================================================
  // MOSTRAR RESULTADOS
  // ====================================================

  function mostrarResultados(
    texto,
    contenedor,
    inputNombre,
    inputId
  ) {

    const busqueda = normalizarTexto(texto);

    inputId.value = "";

    if (busqueda.length < 2) {

      contenedor.innerHTML = "";
      contenedor.classList.add("hidden");
      return;

    }

    const coincidencias = servidores
      .filter((servidor) =>
        normalizarTexto(servidor.nombre)
          .includes(busqueda)
      )
      .slice(0, 8);


    if (coincidencias.length === 0) {

      contenedor.innerHTML = `
        <div class="px-4 py-4 text-sm text-slate-500">
          No se encontraron servidores.
        </div>
      `;

      contenedor.classList.remove("hidden");
      return;

    }


    contenedor.innerHTML = coincidencias
      .map((servidor) => `
        <button
          type="button"
          class="resultado-servidor flex w-full items-center justify-between gap-4 border-b border-slate-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-blue-50"
          data-id="${servidor.id}"
          data-nombre="${servidor.nombre}"
        >
          <div>
            <p class="font-bold text-blue-950">
              ${servidor.nombre}
            </p>

            <p class="mt-1 text-xs text-slate-500">
              ${servidor.ministerio}
            </p>
          </div>

          <span class="text-blue-700">
            Seleccionar
          </span>
        </button>
      `)
      .join("");

    contenedor.classList.remove("hidden");


    contenedor
      .querySelectorAll(".resultado-servidor")
      .forEach((boton) => {

        boton.addEventListener("click", () => {

          inputNombre.value =
            boton.dataset.nombre;

          inputId.value =
            boton.dataset.id;

          contenedor.classList.add("hidden");
          contenedor.innerHTML = "";

        });

      });

  }


  // ====================================================
  // ABRIR Y CERRAR MODAL
  // ====================================================

  function abrirModalProgramacion() {

    modalNuevaProgramacion?.classList.remove(
      "hidden"
    );

    modalNuevaProgramacion?.classList.add(
      "flex"
    );

    document.body.classList.add(
      "overflow-hidden"
    );

  }


  function cerrarModalProgramacion() {

    modalNuevaProgramacion?.classList.add(
      "hidden"
    );

    modalNuevaProgramacion?.classList.remove(
      "flex"
    );

    document.body.classList.remove(
      "overflow-hidden"
    );

    formNuevaProgramacion?.reset();

    if (responsableId) {
      responsableId.value = "";
    }

    if (suplenteId) {
      suplenteId.value = "";
    }

    resultadosResponsable?.classList.add("hidden");
    resultadosSuplente?.classList.add("hidden");

  }


  // ====================================================
  // BUSCADORES
  // ====================================================

  responsableInput?.addEventListener(
    "input",
    () => {

      mostrarResultados(
        responsableInput.value,
        resultadosResponsable,
        responsableInput,
        responsableId
      );

    }
  );


  suplenteInput?.addEventListener(
    "input",
    () => {

      mostrarResultados(
        suplenteInput.value,
        resultadosSuplente,
        suplenteInput,
        suplenteId
      );

    }
  );


  // ====================================================
  // EVENTOS DEL MODAL
  // ====================================================

  btnNuevaProgramacion?.addEventListener(
    "click",
    abrirModalProgramacion
  );

  btnCerrarModalProgramacion?.addEventListener(
    "click",
    cerrarModalProgramacion
  );

  btnCancelarProgramacion?.addEventListener(
    "click",
    cerrarModalProgramacion
  );

  modalNuevaProgramacion?.addEventListener(
    "click",
    (evento) => {

      if (evento.target === modalNuevaProgramacion) {
        cerrarModalProgramacion();
      }

    }
  );


  // ====================================================
  // VALIDAR FORMULARIO
  // ====================================================

  formNuevaProgramacion?.addEventListener(
    "submit",
    async (evento) => {

      evento.preventDefault();


      // ====================================================
      // VALIDAR RESPONSABLE
      // ====================================================

      if (!responsableId.value) {

        alert(
          "Selecciona un responsable de la lista de resultados."
        );

        responsableInput.focus();
        return;

      }


      // ====================================================
      // VALIDAR DATOS PRINCIPALES
      // ====================================================

      if (
        !fechaInput.value ||
        !horaInput.value ||
        !servicioSelect.value ||
        !ministerioSelect.value
      ) {

        alert(
          "Completa la fecha, hora, servicio y ministerio."
        );

        return;

      }


      if (!diaValido(servicioSelect.value,fechaInput.value)) {
        alert("La fecha no corresponde al día del servicio.");
        return;
      }
      try {

        if (botonGuardar) {

          botonGuardar.disabled = true;
          botonGuardar.textContent = "Guardando...";

        }


        // ==================================================
        // PREPARAR DATOS
        // ==================================================

        const datosProgramacion = {

          fecha: fechaInput.value,

          hora: horaInput.value,

          servicio: servicioSelect.value,

          nombreEvento:
            servicioSelect.value === "especial"
              ? nombreEventoInput?.value.trim() || ""
              : "",
          
          ministerio: ministerioSelect.value,

          responsable: {
            id: responsableId.value,
            nombre: responsableInput.value.trim()
          },

          suplente: {
            id: suplenteId.value || "",
            nombre: suplenteInput.value.trim() || ""
          },

          estado: "pendiente",

          creadoPor: {
            uid: auth.currentUser?.uid || "",
            email: auth.currentUser?.email || ""
          },

          creadoEn: serverTimestamp()

        };


        // ==================================================
        // GUARDAR EN FIRESTORE
        // ==================================================

        const referenciaDocumento =
          await addDoc(
            collection(db, "programaciones"),
            datosProgramacion
          );


        console.log(
          "RED Stats | Programación guardada:",
          referenciaDocumento.id,
          datosProgramacion
        );


        alert(
          "✅ Programación guardada correctamente."
        );


        cerrarModalProgramacion();
        await cargarProgramaciones(datosProgramacion.fecha);

              } catch (error) {

        console.error(
          "Error al guardar programación:",
          error
        );

        alert(
          "No fue posible guardar la programación."
        );

      } finally {

        if (botonGuardar) {

          botonGuardar.disabled = false;
          botonGuardar.textContent = "Guardar programación";

        }

      }

    }
  );


// ====================================================
// SERVICIO → HORA AUTOMÁTICA / EVENTO ESPECIAL
// ====================================================

servicioSelect?.addEventListener(
  "change",
  () => {

    const servicio =
      servicioSelect.value;

    const horasPorServicio = {
      martes: "19:00",
      jueves: "19:00",
      domingo8: "08:00",
      domingo10: "10:00"
    };

    // ================================================
    // EVENTO ESPECIAL
    // ================================================

    if (servicio === "especial") {

      contenedorEventoEspecial
        ?.classList.remove(
          "hidden"
        );

      if (nombreEventoInput) {
        nombreEventoInput.required =
          true;
      }

      // Evento especial puede tener
      // cualquier horario.
      if (horaInput) {
        horaInput.value = "";
      }

      return;
    }

    // ================================================
    // SERVICIO REGULAR
    // ================================================

    contenedorEventoEspecial
      ?.classList.add(
        "hidden"
      );

    if (nombreEventoInput) {

      nombreEventoInput.required =
        false;

      nombreEventoInput.value =
        "";

    }

    const hora =
      horasPorServicio[
        servicio
      ];

    if (hora && horaInput) {
      horaInput.value =
        hora;
    }

  }
);

  // ====================================================
  // CARGAR PROGRAMACIONES
  // ====================================================

  let cargaAgenda=0;
  async function cargarProgramaciones(fechaElegida) {
    if (!listaProgramaciones) return;
    const turno=++cargaAgenda;
    listaProgramaciones.textContent="Cargando programaciones…";
    try {
      const res=await getDocs(query(collection(db,"programaciones"),orderBy("fecha","desc")));
      if(turno!==cargaAgenda||!listaProgramaciones.isConnected)return;
      agendaSemanal(listaProgramaciones,res.docs.map(d=>d.data()),fechaElegida);
    } catch(error) {
      console.error(error);
      if(turno===cargaAgenda)listaProgramaciones.textContent="No se pudo cargar la programación. Volvé a abrir el módulo.";
    }
  }
  function diaSV(d){
    const partes=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"America/El_Salvador",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(d).map(p=>[p.type,p.value]));
    return [partes.year+"-"+partes.month+"-"+partes.day,partes.hour+":"+partes.minute];
  }
  function semanaSV(d){
    const t=new Date(d+"T12:00:00Z");
    const mover=n=>new Date(+t+86400000*(n-(t.getUTCDay()+6)%7)).toISOString().slice(0,10);
    return [mover(0),mover(6),mover(-7),mover(7)];
  }
  function filasAgenda(datos){
    const id=x=>String(x?.id||x?.nombre||x||"");
    const nombre=x=>String(typeof x==="string"?x:x?.nombre||"").trim();
    return datos.map(p=>{
      const [fecha,h]=p.fecha?.toDate?diaSV(p.fecha.toDate()):[String(p.fecha||"").slice(0,10),""];
      const s=id(p.servicio),m=id(p.ministerio);
      const hora=String(p.hora||({martes:"19:00",jueves:"19:00",domingo8:"08:00",domingo10:"10:00"})[s]||h).replace(/^(\d{1,2}:\d{2}).*$/,"$1").padStart(5,"0").replace(/^00000$/,"");
      const titulo=s==="especial"?p.nombreEvento||"Evento especial":String(obtenerNombreServicio(s)||"Servicio").split(" · ")[0];
      return {fecha,hora,s,m,titulo,resp:nombre(p.responsable),sup:nombre(p.suplente),estado:p.estado||"pendiente",key:JSON.stringify([fecha,hora,s,titulo])};
    }).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora)||a.m.localeCompare(b.m));
  }
  function gruposAgenda(rows){
    const groups=new Map();
    for(const r of rows){if(!groups.has(r.key))groups.set(r.key,[]);groups.get(r.key).push(r)}
    return [...groups.values()];
  }
  function agendaSemanal(root,datos,seleccion){
    const all=filasAgenda(datos),hoy=diaSV(new Date())[0];
    let fecha=seleccion||hoy,pag=0;
    const norm=x=>String(x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();
    const esc=x=>String(x).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
    const modulo=root.closest("section");
    const numbers=Array.from(modulo.querySelectorAll(":scope > div > article > p:nth-of-type(2)"));
    const hint=numbers[0]?.nextElementSibling;
    if(hint)hint.textContent="Semana seleccionada";
    const service=modulo.querySelector("#filtroServicio");
    const min=modulo.querySelector("#filtroMinisterio");
    const intro=service.parentElement.previousElementSibling?.querySelector("p");
    if(intro)intro.textContent="Abrí un servicio para ver responsables y suplentes.";
    service.setAttribute("aria-label","Filtrar por servicio");
    min.setAttribute("aria-label","Filtrar por ministerio");
    service.value=min.value="";
    function agregarOpciones(select,ids,label){
      const existentes=new Set(Array.from(select.options,o=>o.value));
      for(const id of new Set(ids))if(id&&!existentes.has(id))select.add(new Option(label(id),id));
    }
    agregarOpciones(service,["especial",...all.map(p=>p.s)],s=>s==="especial"?"Eventos especiales":obtenerNombreServicio(s));
    agregarOpciones(min,["acomodacion","seguridad","comunicaciones",...all.map(p=>p.m)],obtenerNombreMinisterio);
    root.innerHTML=`<style>
    .rsagenda{color:#192954;font-size:14px;padding:12px;display:grid;gap:12px}
    .rsagenda nav,.rsagenda header,.rsagenda .filtros{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
    .rsagenda button,.rsagenda input,.rsagenda select{border:1px solid #d9e1ed;background:white;color:#192954;padding:9px 12px;border-radius:10px;max-width:100%;font:inherit}
    .rsagenda button{font-weight:700;cursor:pointer}.rsagenda button:hover{background:#eef5ff}.rsagenda button.actual{background:#1c3371;color:white}
    .rsagenda input[type=search]{flex:1;min-width:160px}.rsagenda details{background:white;border:1px solid #dee5ef;border-radius:14px;margin-bottom:8px;overflow-wrap:anywhere}
    .rsagenda summary{cursor:pointer;padding:15px;font-weight:800}.rsagenda summary small{display:block;margin:6px 0 0 16px;font-size:13px;color:#546783;font-weight:500}
    .rsagenda section{display:grid;grid-template-columns:1fr 2fr 1fr;gap:8px;border-top:1px solid #eef2fa;padding:13px}
    .rsagenda em{color:#9b5500;font-style:normal}.rsagenda strong{color:#087967}
    @media(max-width:620px){.rsagenda section{grid-template-columns:1fr}.rsagenda select{width:100%}}
    </style><div class="rsagenda"><header><button type="button">‹ Anterior</button><button type="button" class="actual">Esta semana</button><button type="button">Siguiente ›</button><input aria-label="Ir a fecha" type="date"></header>
    <b></b><div class="filtros"><input type="search" aria-label="Buscar asignaciones" placeholder="Responsable, suplente o evento"></div>
    <div aria-live="polite"></div><div class="grupos"></div><nav><button type="button">‹ Anterior</button><span></span><button type="button">Siguiente ›</button></nav></div>`;
    const [prev,now,next,back,forward]=root.querySelectorAll("button");
    const [date,q]=root.querySelectorAll("input");
    function pintar(){
      const [a,b]=semanaSV(fecha);
      date.value=fecha;
      root.querySelector("b").textContent=formatearFechaReporte(a)+" – "+formatearFechaReporte(b);
      const week=all.filter(p=>p.fecha>=a&&p.fecha<=b);
      const active=week.filter(p=>!["cancelado","cancelada","inactivo","inactiva"].includes(norm(p.estado)));
      const values=[active.length,new Set(active.filter(p=>p.resp&&p.m).map(p=>p.m)).size,gruposAgenda(active).length,active.filter(p=>!p.resp).length];
      numbers.forEach((el,i)=>{if(i<4)el.textContent=values[i]});
      const rows=week.filter(p=>(!service.value||service.value===p.s)&&(!min.value||min.value===p.m)&&norm([p.resp,p.sup,p.titulo,obtenerNombreMinisterio(p.m)].join(" ")).includes(norm(q.value)));
      const groups=gruposAgenda(rows),total=Math.ceil(groups.length/6);
      root.querySelector("[aria-live]").textContent=groups.length+" servicios · "+rows.length+" asignaciones visibles"+(numbers.length===4?"":" · Semana: "+values.join(" / ")+" (activas, ministerios, servicios, sin responsable)");
      root.querySelector(".grupos").innerHTML=groups.slice(pag*6,pag*6+6).map(g=>{
        const p=g[0],faltan=g.filter(x=>!x.resp).length;
        return `<details><summary>${esc(formatearFechaReporte(p.fecha))} · ${esc(p.titulo)} · ${esc(formatearHoraReporte(p.hora))}
        <small>${esc([...new Set(g.map(x=>obtenerNombreMinisterio(x.m)||"Sin ministerio"))].join(" · "))} — ${faltan?'<em>'+faltan+' sin responsable</em>':'<strong>'+g.length+' de '+g.length+' asignadas</strong>'}</small></summary>
        ${g.map(x=>`<section><b>${esc(obtenerNombreMinisterio(x.m)||"Sin ministerio")}</b><div>${esc(x.resp||"Sin responsable")}${x.sup?"<br>Suplente: "+esc(x.sup):""}</div><div>${esc(x.estado)}</div></section>`).join("")}</details>`;
      }).join("")||(week.length?"Sin coincidencias. Revisá los filtros.":"Sin programaciones esta semana.");
      root.querySelector("nav").style.display=total>1?"flex":"none";
      root.querySelector("nav span").textContent=(pag+1)+" de "+total;
      back.disabled=!pag;forward.disabled=pag+1>=total;
    }
    function ir(d){fecha=d;pag=0;pintar()}
    prev.onclick=()=>ir(semanaSV(fecha)[2]);next.onclick=()=>ir(semanaSV(fecha)[3]);now.onclick=()=>ir(hoy);
    date.onchange=()=>ir(date.value||hoy);q.oninput=service.onchange=min.onchange=()=>ir(fecha);
    back.onclick=()=>{if(pag){pag--;pintar()}};forward.onclick=()=>{pag++;pintar()};
    pintar();
  }

  await cargarServidores();

  await cargarProgramaciones();

}


// ======================================================
// REPORTES
// ======================================================

function diaValido(servicio,fecha){
  const dia={martes:2,jueves:4,domingo8:0,domingo10:0}[servicio];
  return dia===undefined || new Date(fecha+"T12:00:00").getDay()===dia;
}

async function corregirFechas(grupo,fecha){
  await runTransaction(db,async tx=>{
    const cambios=[];
    for(const p of grupo){
      const ref=doc(db,"programaciones",p.id);
      const actual=(await tx.get(ref)).data();
      if(!actual || actual.fecha!==p.fecha || actual.servicio!==p.servicio || actual.ministerio!==p.ministerio || actual.hora!==p.hora || actual.nombreEvento!==p.nombreEvento)
        throw Error("La programación cambió o usa un formato antiguo. Revisala antes de continuar.");
      const rep=doc(db,"reportes",actual.reporteId || p.id);
      const r=(await tx.get(rep)).data();
      if(!r && (actual.reporteId || actual.estado==="completado")) throw Error("No se encontró el reporte vinculado.");
      if(r && ((r.programacionId && r.programacionId!==p.id) || (r.ministerio && r.ministerio!==p.ministerio) || (r.servicio && r.servicio!==p.servicio))) throw Error("El reporte pertenece a otra programación o servicio.");
      cambios.push(ref);
      if(r) cambios.push(rep);
    }
    for(const ref of cambios) tx.update(ref,{fecha});
  });
}

async function cargarReportesUsuario(
  datosUsuario,
  rol,
  ministerioStats
) {

  const listaReportes =
    document.getElementById(
      "listaReportes"
    );


  if (!listaReportes) {
    return;
  }


  try {

    // ====================================================
    // CARGAR PROGRAMACIONES
    // ====================================================

    const consulta =
      query(
        collection(
          db,
          "programaciones"
        ),
        orderBy(
          "fecha",
          "desc"
        )
      );


    const resultado =
      await getDocs(
        consulta
      );


    // ====================================================
    // NORMALIZAR PROGRAMACIONES
    //
    // RED Stats ha tenido dos estructuras:
    //
    // NUEVA:
    // ministerio: "acomodacion"
    // servicio: "domingo10"
    // fecha: "2026-08-23"
    //
    // ANTIGUA:
    // ministerio: { id, nombre }
    // servicio: { id, nombre }
    // fecha: Timestamp
    //
    // Aquí hacemos compatibles ambas.
    // ====================================================

    let programaciones =
      resultado.docs.map((documento) => {

        const datos =
          documento.data();


        // ==================================================
        // NORMALIZAR MINISTERIO
        // ==================================================

        const ministerio =
          datos.ministerio &&
          typeof datos.ministerio === "object"
            ? datos.ministerio.id || ""
            : datos.ministerio || "";


        // ==================================================
        // NORMALIZAR SERVICIO
        // ==================================================

        const servicio =
          datos.servicio &&
          typeof datos.servicio === "object"
            ? datos.servicio.id || ""
            : datos.servicio || "";


        // ==================================================
        // NORMALIZAR FECHA Y HORA
        // ==================================================

        let fecha =
          datos.fecha || "";

        let hora =
          datos.hora || "";


        if (
          fecha &&
          typeof fecha.toDate === "function"
        ) {

          const fechaJS =
            fecha.toDate();


          const anio =
            fechaJS.getFullYear();

          const mes =
            String(
              fechaJS.getMonth() + 1
            ).padStart(
              2,
              "0"
            );

          const dia =
            String(
              fechaJS.getDate()
            ).padStart(
              2,
              "0"
            );


          fecha =
            `${anio}-${mes}-${dia}`;


          if (!hora) {

            const horas =
              String(
                fechaJS.getHours()
              ).padStart(
                2,
                "0"
              );

            const minutos =
              String(
                fechaJS.getMinutes()
              ).padStart(
                2,
                "0"
              );


            hora =
              `${horas}:${minutos}`;

          }

        }


        return {

          id:
            documento.id,

          ...datos,

          ministerio,

          servicio,

          fecha,

          hora

        };

      });


    // ====================================================
    // SOLO MINISTERIOS QUE REPORTAN POR SERVICIO
    // ====================================================

    const MINISTERIOS_REPORTES_REGULARES = [
      "acomodacion",
      "seguridad",
      "comunicaciones"
    ];


    programaciones =
      programaciones.filter(
        (programacion) =>
          MINISTERIOS_REPORTES_REGULARES.includes(
            programacion.ministerio
          )
      );


    // ====================================================
    // FILTRAR SEGÚN PERMISOS
    // ====================================================

    const esAdministrador =
      rol === "admin" ||
      rol === "superadmin";


    if (!esAdministrador) {

      if (!ministerioStats) {

        listaReportes.innerHTML = `
          <div class="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">

            <p class="font-bold text-amber-800">
              Tu usuario no tiene un ministerio asignado en RED Stats.
            </p>

          </div>
        `;

        return;

      }


      programaciones =
        programaciones.filter(
          (programacion) =>
            programacion.ministerio ===
            ministerioStats
        );

    }


    // ====================================================
    // SIN REPORTES
    // ====================================================

    if (
      programaciones.length === 0
    ) {

      listaReportes.innerHTML = `
        <div class="flex min-h-52 items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center">

          <div>

            <div class="text-5xl">
              📝
            </div>

            <p class="mt-4 font-bold text-blue-950">
              No hay reportes asignados
            </p>

            <p class="mt-2 text-sm text-slate-500">
              Cuando exista una programación aparecerá aquí.
            </p>

          </div>

        </div>
      `;

      return;

    }


    // ====================================================
    // MOSTRAR REPORTES
    // ====================================================

    const esc = x => String(x ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
    const grupos = new Map();
    for (const p of programaciones) {
      const clave = JSON.stringify([p.fecha,p.servicio,p.hora,p.nombreEvento || ""]);
      if (!grupos.has(clave)) grupos.set(clave,[]);
      grupos.get(clave).push(p);
    }
    const servicios = [...grupos.values()].sort(([a],[b]) =>
      (b.fecha+" "+b.hora).localeCompare(a.fecha+" "+a.hora));
    const pendiente = p => !p.estado || p.estado==="pendiente";
    const sinAsignar = g => esAdministrador ? MINISTERIOS_REPORTES_REGULARES.filter(m=>!g.some(x=>x.ministerio===m)) : [];
    const titulo = p => p.servicio==="especial" ? (p.nombreEvento || "Evento especial")+" · "+p.hora : obtenerNombreServicio(p.servicio);
    listaReportes.innerHTML = `
      <div class="flex flex-wrap gap-2 items-center">
        <select aria-label="Mes" class="rounded-xl border p-3"><option value="">Todos los meses</option>
        ${[...new Set(servicios.map(([p])=>String(p.fecha).slice(0,7)))].map(m=>`<option value="${esc(m)}">${esc(m.split("-").reverse().join("/"))}</option>`).join("")}</select>
        <select aria-label="Estado del servicio" class="rounded-xl border p-3"><option value="">Todos los servicios</option><option value="p">Con pendientes</option><option value="c">Completos</option></select>
        <input type="search" aria-label="Buscar reportes" placeholder="Servicio, ministerio o responsable" class="min-w-0 flex-1 rounded-xl border p-3" style="flex-basis:240px">
      </div>
      <div class="flex items-center justify-between gap-2"><button type="button" class="rounded-xl border bg-white p-2">‹ Anterior</button><span aria-live="polite" class="text-sm text-slate-600"></span><button type="button" class="rounded-xl border bg-white p-2">Siguiente ›</button></div>
      <div class="space-y-3"></div>`;
    const [mes,filtro] = listaReportes.querySelectorAll("select");
    const buscar = listaReportes.querySelector("input");
    const [antes,despues] = listaReportes.querySelectorAll("button");
    const indicador = listaReportes.querySelector("span");
    const panel = listaReportes.lastElementChild;
    const normal = x => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    let pagina=0;
    function pintar(){
      const filas = servicios.filter(g => String(g[0].fecha).startsWith(mes.value)
        && (!filtro.value || (g.some(pendiente)||sinAsignar(g).length>0)===(filtro.value==="p"))
        && normal([titulo(g[0]),g[0].fecha,...g.flatMap(p=>[obtenerNombreMinisterio(p.ministerio),p.responsable?.nombre])].join(" ")).includes(normal(buscar.value.trim())));
      const total=Math.ceil(filas.length/6);
      antes.disabled=pagina===0;
      despues.disabled=pagina+1>=total;
      indicador.textContent=total ? `${filas.length} servicios · ${pagina+1} de ${total}` : "Sin resultados";
      const visibles=filas.slice(pagina*6,pagina*6+6);
      panel.innerHTML=visibles.map(g=>{
        const p=g[0], faltan=g.filter(pendiente), libres=sinAsignar(g);
        return `<details class="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <summary class="cursor-pointer p-4 font-bold text-blue-950">
            ${esc(formatearFechaReporte(p.fecha))} · ${esc(titulo(p))}
            <span class="ml-2 text-sm ${faltan.length || libres.length?"text-amber-700":"text-green-700"}">${g.length-faltan.length}/${g.length+libres.length} recibidos</span>
            ${faltan.length?`<div class="mt-2 text-sm font-normal text-amber-700">Pendientes · ${faltan.map(x=>esc(obtenerNombreMinisterio(x.ministerio))).join(", ")}</div>`:""}
            ${libres.length?`<div class="mt-2 text-sm font-normal text-amber-700">Sin programar · ${libres.map(m=>esc(obtenerNombreMinisterio(m))).join(", ")}</div>`:""}
          </summary>
          ${g.map(x=>`<div class="flex flex-wrap items-center justify-between gap-2 border-t p-4">
            <div><strong>${esc(obtenerNombreMinisterio(x.ministerio))}</strong> · ${pendiente(x)?"Pendiente":"Recibido"}<div class="text-sm text-slate-500">${esc(x.responsable?.nombre || "Sin responsable")}</div></div>
            <button type="button" class="btnAbrirReporte rounded-xl bg-blue-900 px-4 py-2 font-bold text-white"
              data-id="${esc(x.id)}" data-ministerio="${esc(x.ministerio)}" data-servicio="${esc(x.servicio)}" data-nombre-evento="${esc(x.nombreEvento)}" data-fecha="${esc(x.fecha)}" data-estado="${esc(x.estado||"pendiente")}" data-responsable="${esc(x.responsable?.nombre)}">${pendiente(x)?"Abrir":"Ver"} reporte</button>
          </div>`).join("")}
          ${esAdministrador?`<details class="border-t p-4"><summary class="cursor-pointer font-bold text-blue-900">Corregir fecha</summary>
          <form class="mt-3 flex flex-wrap gap-2"><select aria-label="Programaciones a corregir" class="rounded-xl border p-2">${g.map(x=>`<option value="${esc(x.id)}">${esc(obtenerNombreMinisterio(x.ministerio))}</option>`).join("")}${g.length>1?'<option value="">Todo el servicio</option>':""}</select>
          <input type="date" required aria-label="Nueva fecha" value="${esc(p.fecha)}" class="rounded-xl border p-2"><button class="rounded-xl bg-blue-900 p-2 text-white">Guardar fecha</button></form></details>`:""}
        </details>`;
      }).join("");
      panel.querySelectorAll("form").forEach((form,i)=>form.onsubmit=async e=>{
        e.preventDefault();
        const [sel,input,btn]=form.elements;
        const grupo=visibles[i].filter(p=>!sel.value || p.id===sel.value);
        const fecha=input.value;
        if(!diaValido(grupo[0].servicio,fecha)) return alert("La fecha no corresponde al día del servicio.");
        if(programaciones.some(x=>x.fecha===fecha && grupo.some(p=>x.id!==p.id && x.servicio===p.servicio && x.ministerio===p.ministerio && (p.servicio!=="especial" || (x.nombreEvento===p.nombreEvento && x.hora===p.hora))))) return alert("Ya existe una programación para ese ministerio y servicio en la fecha elegida.");
        if(!confirm(`¿Guardar la fecha ${fecha} para ${grupo.map(x=>obtenerNombreMinisterio(x.ministerio)).join(", ")} y sus reportes vinculados?`)) return;
        btn.disabled=true;
        try {
          await corregirFechas(grupo,fecha);
          alert("Fecha guardada. Si ya sincronizaste estadísticas, revisá el consolidado.");
          await cargarReportesUsuario(datosUsuario,rol,ministerioStats);
        } catch(err){alert("No se guardaron los cambios. "+err.message);}
        finally {btn.disabled=false;}
      });
      enlazar();
    }
    antes.onclick=()=>{if(pagina>0){pagina--;pintar();}};
    despues.onclick=()=>{pagina++;pintar();};
    for(const control of [mes,filtro,buscar]) control.oninput=()=>{pagina=0;pintar();};
    pintar();
    function enlazar(){
    // ABRIR REPORTE
    // ====================================================

    listaReportes
      .querySelectorAll(
        ".btnAbrirReporte"
      )
      .forEach((boton) => {

        boton.addEventListener(
          "click",
          async () => {

          const ministerio =
            boton.dataset.ministerio;
          
          const programacionId =
            boton.dataset.id;
          
          const servicio =
            boton.dataset.servicio;
          
          const nombreEvento =
            boton.dataset.nombreEvento || "";
          
          const fecha =
            boton.dataset.fecha;
          
          const estado =
            boton.dataset.estado ||
            "pendiente";
          
          const responsable =
            boton.dataset.responsable ||
            "";


            // ==================================================
            // MÓDULO ACOMODACIÓN
            // ==================================================

            if (
              ministerio ===
              "acomodacion"
            ) {

              contenidoModulo.className =
                "mt-7";

              contenidoModulo.innerHTML =
                "";


              if (
                estado !==
                "pendiente"
              ) {

                try {

                  const reporteRef =
                    doc(
                      db,
                      "reportes",
                      programacionId
                    );


                  const reporteSnap =
                    await getDoc(
                      reporteRef
                    );


                  if (
                    !reporteSnap.exists()
                  ) {

                    alert(
                      "El reporte figura como recibido, pero no se encontró el documento guardado."
                    );

                    return;

                  }


                  renderAcomodacion(
                    contenidoModulo,
                    {

                      programacionId,

                      servicioId:
                        servicio,

                      servicio:
              servicio === "especial"
                ? nombreEvento ||
                  "Evento especial"
                : obtenerNombreServicio(
                    servicio
                  ),

                      fecha,

                      modo:
                        "lectura",

                      reporteExistente:
                        reporteSnap.data()

                    }
                  );


                } catch (error) {

                  console.error(
                    "Error al cargar reporte recibido de Acomodación:",
                    error
                  );


                  alert(
                    "No fue posible cargar el reporte recibido de Acomodación."
                  );

                }


                return;

              }


          renderAcomodacion(
            contenidoModulo,
            {
              programacionId,
          
              servicioId:
                servicio,
          
              servicio:
          servicio === "especial"
            ? nombreEvento ||
              "Evento especial"
            : obtenerNombreServicio(
                servicio
              ),
                  
              fecha,
          
              responsable,
          
              modo:
                "edicion"
            }
            );


              return;

            }


            // ==================================================
            // MÓDULO SEGURIDAD
            // ==================================================

            if (
              ministerio ===
              "seguridad"
            ) {

              contenidoModulo.className =
                "mt-7";

              contenidoModulo.innerHTML =
                "";


              if (
                estado !==
                "pendiente"
              ) {

                try {

                  const reporteRef =
                    doc(
                      db,
                      "reportes",
                      programacionId
                    );


                  const reporteSnap =
                    await getDoc(
                      reporteRef
                    );


                  if (
                    !reporteSnap.exists()
                  ) {

                    alert(
                      "El reporte figura como recibido, pero no se encontró el documento guardado."
                    );

                    return;

                  }


                  renderSeguridad(
                    contenidoModulo,
                    {

                      programacionId,

                      servicioId:
                        servicio,

                      servicio:
          servicio === "especial"
            ? nombreEvento ||
              "Evento especial"
            : obtenerNombreServicio(
                servicio
              ),

                      fecha,

                      modo:
                        "lectura",

                      reporteExistente:
                        reporteSnap.data()

                    }
                  );


                } catch (error) {

                  console.error(
                    "Error al cargar reporte recibido de Seguridad:",
                    error
                  );


                  alert(
                    "No fue posible cargar el reporte recibido de Seguridad."
                  );

                }


                return;

              }


renderSeguridad(
  contenidoModulo,
  {
    programacionId,

    servicioId:
      servicio,

servicio:
  servicio === "especial"
    ? nombreEvento ||
      "Evento especial"
    : obtenerNombreServicio(
        servicio
      ),

    fecha,

    responsable,

    modo:
      "edicion"
  }
);


              return;

            }


            // ==================================================
            // MÓDULO COMUNICACIONES
            // ==================================================

            if (
              ministerio ===
              "comunicaciones"
            ) {

              contenidoModulo.className =
                "mt-7";

              contenidoModulo.innerHTML =
                "";


              if (
                estado !==
                "pendiente"
              ) {

                try {

                  const reporteRef =
                    doc(
                      db,
                      "reportes",
                      programacionId
                    );


                  const reporteSnap =
                    await getDoc(
                      reporteRef
                    );


                  if (
                    !reporteSnap.exists()
                  ) {

                    alert(
                      "El reporte figura como recibido, pero no se encontró el documento guardado."
                    );

                    return;

                  }


                  renderComunicaciones(
                    contenidoModulo,
                    {

                      programacionId,

                      servicioId:
                        servicio,

                      servicio:
                servicio === "especial"
                  ? nombreEvento ||
                    "Evento especial"
                  : obtenerNombreServicio(
                      servicio
                    ),

                      fecha,

                      modo:
                        "lectura",

                      reporteExistente:
                        reporteSnap.data()

                    }
                  );


                } catch (error) {

                  console.error(
                    "Error al cargar reporte recibido de Comunicaciones:",
                    error
                  );


                  alert(
                    "No fue posible cargar el reporte recibido de Comunicaciones."
                  );

                }


                return;

              }


renderComunicaciones(
  contenidoModulo,
  {
    programacionId,

    servicioId:
      servicio,

       servicio:
      servicio === "especial"
        ? nombreEvento ||
          "Evento especial"
        : obtenerNombreServicio(
            servicio
          ),

    fecha,

    responsable,

    modo:
      "edicion"
  }
);


              return;

            }


            alert(
              "Este ministerio todavía no tiene formulario conectado."
            );

          }
        );

      });


    }
  } catch (error) {

    console.error(
      "Error al cargar reportes:",
      error
    );


    listaReportes.innerHTML = `
      <div class="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">

        <p class="font-bold text-red-700">
          No fue posible cargar los reportes.
        </p>

      </div>
    `;

  }

}


// ======================================================
// NOMBRES Y FORMATO DE REPORTES
// ======================================================

function obtenerNombreMinisterio(
  ministerio
) {

  const nombres = {

    acomodacion:
      "Acomodación",

    seguridad:
      "Seguridad",

    comunicaciones:
      "Comunicaciones"

  };


  return (
    nombres[ministerio] ||
    ministerio
  );

}


function obtenerNombreServicio(
  servicio
) {

  const nombres = {

    martes:
      "Martes · 7:00 p. m.",

    jueves:
      "Jueves · 7:00 p. m.",

    domingo8:
      "Domingo · 8:00 a. m.",

    domingo10:
      "Domingo · 10:00 a. m."

  };


  return (
    nombres[servicio] ||
    servicio
  );

}


function formatearFechaReporte(
  fecha
) {

  if (!fecha) {
    return "Sin fecha";
  }


  const partes =
    String(fecha).split("-");


  if (
    partes.length !== 3
  ) {

    return fecha;

  }


  return (
    `${partes[2]}/` +
    `${partes[1]}/` +
    `${partes[0]}`
  );

}


function formatearHoraReporte(
  hora
) {

  if (!hora) {
    return "Sin hora";
  }


  const partes =
    String(hora).split(":");


  if (
    partes.length < 2
  ) {

    return hora;

  }


  let horas =
    Number(
      partes[0]
    );


  const minutos =
    partes[1];


  if (
    !Number.isFinite(
      horas
    )
  ) {

    return hora;

  }


  const periodo =
    horas >= 12
      ? "p. m."
      : "a. m.";


  horas =
    horas % 12 || 12;


  return (
    `${horas}:` +
    `${minutos} ` +
    `${periodo}`
  );

}


// ======================================================
// CERRAR SESIÓN
// ======================================================

btnCerrarSesion?.addEventListener(
  "click",
  async () => {

    try {

      btnCerrarSesion.disabled =
        true;


      await signOut(
        auth
      );


      localStorage.removeItem(
        "redStatsUsuario"
      );


      sessionStorage.clear();


      window.location.href =
        "login.html";


    } catch (error) {

      console.error(
        "Error al cerrar sesión:",
        error
      );


      alert(
        "No fue posible cerrar la sesión. Inténtalo nuevamente."
      );


      btnCerrarSesion.disabled =
        false;

    }

  }
);


// ======================================================
// PROTEGER EL PANEL
// ======================================================


const rdStyle=document.createElement("style");
rdStyle.textContent=`
.rd-ancho{max-width:none!important;padding:12px clamp(8px,1.4vw,24px)!important}
.rd-ancho>section:not(#contenidoModulo){display:none!important}
.rd-ancho>#contenidoModulo{padding:0!important;margin:0!important;box-shadow:none!important;background:transparent!important}
#rdDigital[aria-current],#rdCasa[aria-current]{background:#ffffff25;color:white;box-shadow:inset 3px 0 #55d8d9}
.rd-carga{display:flex;align-items:center;gap:12px;padding:20px;border-radius:16px;background:white;color:#1a3567;font-weight:600}
.rd-carga:before{content:"";width:21px;height:21px;border-radius:50%;border:3px solid #d4e4f6;border-top-color:#07869a;animation:rd-spin .85s linear infinite}
@keyframes rd-spin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.rd-carga:before{animation:none}}
`;
document.head.append(rdStyle);
async function abrirDigital(panel,analista=false,nombre="") {
  panel.classList.add("rd-carga");
  panel.setAttribute("role","status");
  panel.textContent="Abriendo Plataformas digitales…";
  try {
    const {abrir}=await import("./modulos/nube.js?v=99");
    if(panel.isConnected) await abrir(panel,auth,db,analista,nombre);
  } catch(error) {
    panel.classList.remove("rd-carga");panel.textContent="No se pudo cargar el tablero. "+error.message;
  }
}
function adminDeStats(p,u){
  return p.rol==="comunicaciones" && p.rolStats==="admin" && p.activo===true &&
    p.estado!=="inactivo" && u.emailVerified && p.uidStats===u.uid;
}
function accesoDigital(p,u) {
  return p.activo===true && p.estado!=="inactivo" && p.uidStats===u.uid &&
    u.emailVerified && p.rol==="comunicaciones" && p.rolStats==="analista_digital" &&
    p.puedeEditarDigital===true;
}
function soloDigital(usuario,entrada) {
  const panel=document.createElement("main");
  panel.style.cssText="background:#eef4fa;min-height:100vh;padding:12px";
  const barra=document.createElement("header");
  barra.style.cssText="display:flex;justify-content:space-between;padding:12px;font-weight:700;color:#162957";
  barra.textContent="RED STATS · "+usuario;
  const salir=document.createElement("button");
  salir.textContent="Cerrar sesión";
  salir.onclick=()=>signOut(auth);
  barra.append(salir);
  const contenido=document.createElement("div");
  panel.append(barra,contenido);
  document.body.replaceChildren(panel);
  document.body.style.overflow="auto";
  if(entrada)abrirDigital(contenido,true,usuario);
  else contenido.textContent="Acceso pendiente o perfil no disponible. Volvé a iniciar sesión.";
}
let sesionPanel;
onAuthStateChanged(auth,async u=>{
  if(!u){
    localStorage.removeItem("redStatsUsuario");
    location.replace("login.html");
    return;
  }
  if(sesionPanel && sesionPanel!==u.uid){location.reload();return}
  sesionPanel=u.uid;
  try {
    const correo=u.email.toLowerCase();
    const p=(await getDocFromServer(doc(db,"usuarios",correo))).data();
    if(auth.currentUser?.uid!==u.uid)return;
    if(!p||p.activo===false||p.estado==="inactivo")throw Error("Perfil inactivo");
    if(p.rolStats==="analista_digital"){
      soloDigital(p.nombre||"Comunicaciones",accesoDigital(p,u));
      return;
    }
    const delegado=adminDeStats(p,u);
    if(p.rolStats==="admin" && p.rol==="comunicaciones" && !delegado)throw Error("Revisá el UID y el correo");
    const datosUsuario={uid:u.uid,nombre:p.nombre||u.displayName||"Usuario",correo,
      rol:delegado?"admin":p.rol||"coordinador",ministerioStats:delegado?null:p.ministerioStats||null};
    localStorage.setItem("redStatsUsuario",JSON.stringify(datosUsuario));
    mostrarUsuario(datosUsuario,u);
    if(menuUsuarios && ((p.rol==="superadmin" && u.emailVerified && p.uidStats===u.uid) || (delegado && p.puedeEditarDigital===true))){
      const b=document.createElement("button");
      b.id="rdDigital";b.type="button";
      b.className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-semibold text-blue-100 hover:bg-white/10";
      b.textContent="🌐 Plataformas digitales";
      b.onclick=()=>{
        if(window.innerWidth<1024)cerrarMenu();
        if(b.hasAttribute("aria-current"))return;
        document.querySelectorAll(".opcion-menu").forEach(el=>{
          el.classList.remove("bg-white/15");el.classList.add("text-blue-100");
        });
        document.getElementById("rdCasa")?.removeAttribute("aria-current");
        b.setAttribute("aria-current","page");
        contenidoModulo.parentElement.classList.add("rd-ancho");
        const panel=document.createElement("div");
        contenidoModulo.replaceChildren(panel);
        window.scrollTo(0,0);
        abrirDigital(panel,false,datosUsuario.nombre);
      };
      menuUsuarios.before(b);
    }
    // Vuelve a Casa · acceso específico, independiente del rol general.
    document.getElementById("rdCasa")?.remove();
    const casaSupervisor=p.rol==="superadmin" && u.emailVerified && p.uidStats===u.uid;
    const casaIdentidad=u.emailVerified && p.uidStats===u.uid;
    const casaPermiso=casaSupervisor || (casaIdentidad && p.puedeVerVuelveACasa===true);
    const casaEditar=casaSupervisor || (casaIdentidad && p.puedeVerVuelveACasa===true && p.puedeEditarVuelveACasa===true);
    if(menuUsuarios && casaPermiso){
      const b=document.createElement("button");
      b.id="rdCasa";b.type="button";
      b.className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-semibold text-blue-100 hover:bg-white/10";
      b.textContent="🏠 Vuelve a Casa";
      b.onclick=async()=>{
        if(window.innerWidth<1024)cerrarMenu();
        if(b.hasAttribute("aria-current"))return;
        document.querySelectorAll(".opcion-menu").forEach(el=>{
          el.classList.remove("bg-white/15");el.classList.add("text-blue-100");
        });
        document.getElementById("rdDigital")?.removeAttribute("aria-current");
        b.setAttribute("aria-current","page");
        contenidoModulo.parentElement.classList.add("rd-ancho");
        const panel=document.createElement("div");
        panel.textContent="Cargando campaña…";
        contenidoModulo.replaceChildren(panel);
        window.scrollTo(0,0);
        try {
          const {renderVuelveACasa}=await import("./modulos/vuelve-a-casa.js?v=20270101");
          if(panel.isConnected && auth.currentUser?.uid===u.uid)await renderVuelveACasa(panel,auth,db,casaEditar);
        } catch(error) {
          if(panel.isConnected)panel.textContent="No se pudo abrir Vuelve a Casa. Verificá la conexión y los permisos.";
          console.error("Vuelve a Casa",error.code||error.name);
        }
      };
      menuUsuarios.before(b);
    }
    cargarModulo("dashboard");
    pantallaCarga?.classList.add("hidden");
  } catch(e){
    console.error(e);
    if(auth.currentUser?.uid===u.uid)soloDigital("RED Stats",false);
  }
});
