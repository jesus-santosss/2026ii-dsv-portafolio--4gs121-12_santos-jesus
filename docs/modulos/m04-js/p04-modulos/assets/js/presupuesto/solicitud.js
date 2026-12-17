
/* solicitud.js — Formulario de solicitud con validación.
   Práctica 4 · Paso 4.2. */

import * as plan from "./plan.js";
import { totalTexto, especie } from "./tabla.js";

// Referencias del formulario.
const formSolicitud = document.querySelector("#form-solicitud");
const resumen = document.querySelector("#resumen");

const { dueno, correo, mascota, fecha } = formSolicitud.elements;

const campos = [dueno, correo, mascota, fecha];

// Mensaje de error según la validación.
function mensajePara(campo) {
  if (campo.validity.valueMissing) {
    return "Este dato es obligatorio.";
  }

  if (campo.validity.typeMismatch) {
    return "Introduce una dirección de correo válida.";
  }

  if (campo.validity.tooShort) {
    return `Escribe al menos ${campo.minLength} caracteres.`;
  }

  if (campo.validity.customError) {
    return campo.validationMessage;
  }

  return "";
}

// Muestra el error de cada campo.
function mostrarError(campo) {
  const mensaje = document.querySelector(`#error-${campo.id}`);

  mensaje.textContent = mensajePara(campo);
  campo.classList.toggle("invalido", !campo.validity.valid);
}

// Comprueba que la fecha no sea domingo.
function revisarFecha() {
  fecha.setCustomValidity("");

  if (fecha.value) {
    const dia = new Date(`${fecha.value}T12:00:00`).getDay();

    if (dia === 0) {
      fecha.setCustomValidity(
        "La clínica no atiende los domingos. Elige otra fecha."
      );
    }
  }
}

// Inicia los eventos del formulario.
export function iniciarSolicitud() {

  // Validación mientras se escribe.
  formSolicitud.addEventListener("input", (event) => {
    const campo = event.target;

    if (!campos.includes(campo)) return;

    if (campo === fecha) {
      revisarFecha();
    }

    mostrarError(campo);
  });

  // Envío de la solicitud.
  formSolicitud.addEventListener("submit", (event) => {
    event.preventDefault();

    revisarFecha();
    campos.forEach(mostrarError);

    if (!formSolicitud.checkValidity()) {
      campos.find((campo) => !campo.validity.valid).focus();
      resumen.textContent = "Revisa los datos marcados.";
      return;
    }

    if (plan.listar().length === 0) {
      resumen.textContent =
        "Agrega al menos un servicio a tu plan antes de enviar la solicitud.";
      return;
    }

    const datos = Object.fromEntries(new FormData(formSolicitud));

    const solicitud = {
      ...datos,
      especie: especie(),
      servicios: plan.listar(),
      total: totalTexto()
    };

    console.log("Solicitud enviada:", solicitud);

    resumen.textContent =
      `Gracias, ${solicitud.dueno}. Recibimos la solicitud para ` +
      `${solicitud.mascota} (${solicitud.servicios.length} servicio(s), ` +
      `${solicitud.total}) para el ${solicitud.fecha}. ` +
      `Te escribiremos a ${solicitud.correo}.`;

    formSolicitud.reset();

    campos.forEach((campo) => {
      campo.setCustomValidity("");
      campo.classList.remove("invalido");
      mostrarError(campo);
    });
  });
}

// Botón de enviar para controlar la carga.
export const botonEnviar = formSolicitud.querySelector("button");
