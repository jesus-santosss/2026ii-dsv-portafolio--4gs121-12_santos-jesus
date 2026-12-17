
/* main.js — Punto de entrada del presupuesto (Práctica 4).
   Solo importa, conecta y arranca.
   Paso 5. */

import { obtenerServicios } from "./api.js";
import { crearEstado, mensajeDeError } from "./estado.js";
import { iniciarTabla, usarServicios, pintarPlan } from "./tabla.js";
import { iniciarSolicitud, botonEnviar } from "./solicitud.js";

// Objeto para controlar la carga y los mensajes.
const estado = crearEstado({
  contenedor: document.querySelector("#estado-carga"),
  mensaje: document.querySelector("#mensaje-carga"),
  reintentar: document.querySelector("#btn-reintentar"),
  controles: [
    document.querySelector("#filtro-categoria"),
    document.querySelector("#filtro-especie"),
    document.querySelector("#buscar"),
    botonEnviar,
  ],
});

// Carga los servicios y actualiza la página.
async function cargarServicios() {
  estado.cargando();

  try {
    usarServicios(await obtenerServicios());
    estado.listo();
  } catch (error) {
    console.error("No se pudieron cargar los servicios:", error);
    estado.error(mensajeDeError(error));
  }
}

// Arranque del presupuesto.
document.querySelector("#btn-reintentar")
  .addEventListener("click", cargarServicios);

iniciarTabla();
iniciarSolicitud();
pintarPlan();
cargarServicios();
