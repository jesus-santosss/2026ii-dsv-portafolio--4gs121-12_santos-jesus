
"use strict";

// =====================================================================
// FORMATO DE PRECIOS
// =====================================================================

function formatearPrecio(valor) {
  if (valor === null) {
    return "no aplica";
  }

  return `B/. ${valor.toFixed(2)}`;
}

// =====================================================================
// PASO 1 - REFERENCIAS Y TABLA
// =====================================================================

const tablaServicios = document.querySelector("#tabla-servicios");
const sinResultados = document.querySelector("#sin-resultados");
const filtroCategoria = document.querySelector("#filtro-categoria");
const filtroEspecie = document.querySelector("#filtro-especie");
const buscar = document.querySelector("#buscar");
const listaPlan = document.querySelector("#lista-plan");
const planVacio = document.querySelector("#plan-vacio");
const totalPlan = document.querySelector("#total-plan");
const formSolicitud = document.querySelector("#form-solicitud");
const resumen = document.querySelector("#resumen");

const plan = [];

function crearCelda(texto, clase) {
  const td = document.createElement("td");
  td.textContent = texto;

  if (clase) {
    td.classList.add(clase);
  }

  return td;
}

// TODO 1.3
function crearFila(servicio) {
  const fila = document.createElement("tr");

  fila.append(
    crearCelda(servicio.codigo),
    crearCelda(servicio.nombre),
    crearCelda(servicio.categoria),
    crearCelda(
      formatearPrecio(servicio.precioPerro),
      servicio.precioPerro === null ? "no-aplica" : ""
    ),
    crearCelda(
      formatearPrecio(servicio.precioGato),
      servicio.precioGato === null ? "no-aplica" : ""
    )
  );

  const celdaAccion = document.createElement("td");
  const boton = document.createElement("button");

  boton.type = "button";
  boton.textContent = plan.includes(servicio.codigo) ? "En el plan" : "Agregar";
  boton.dataset.codigo = servicio.codigo;
  boton.disabled = plan.includes(servicio.codigo);

  celdaAccion.append(boton);
  fila.append(celdaAccion);

  return fila;
}

// TODO 1.4 y 2.2
function pintarTabla() {
  const categoria = filtroCategoria.value;
  const texto = buscar.value.trim().toLowerCase();

  const filtrados = SERVICIOS.filter((servicio) => {
    const coincideCategoria =
      categoria === "todas" || servicio.categoria === categoria;

    const coincideTexto =
      servicio.nombre.toLowerCase().includes(texto);

    return coincideCategoria && coincideTexto;
  });

  tablaServicios.replaceChildren(...filtrados.map(crearFila));
  sinResultados.hidden = filtrados.length !== 0;
}

// =====================================================================
// PASO 2 - FILTROS
// =====================================================================

// TODO 2.1
function llenarCategorias() {
  const categorias = [...new Set(
    SERVICIOS.map((servicio) => servicio.categoria)
  )];

  const opciones = categorias.map((categoria) => {
    const opcion = document.createElement("option");
    opcion.value = categoria;
    opcion.textContent = categoria;
    return opcion;
  });

  filtroCategoria.append(...opciones);
}

// TODO 2.3
filtroCategoria.addEventListener("change", pintarTabla);
buscar.addEventListener("input", pintarTabla);
filtroEspecie.addEventListener("change", pintarPlan);

// =====================================================================
// PASO 3 - MI PLAN
// =====================================================================

// TODO 3.1
function precioSegunEspecie(servicio) {
  if (filtroEspecie.value === "perro") {
    return servicio.precioPerro;
  }

  return servicio.precioGato;
}

// TODO 3.2
function pintarPlan() {
  const serviciosElegidos = plan.map((codigo) =>
    SERVICIOS.find((servicio) => servicio.codigo === codigo)
  );

  const elementos = serviciosElegidos.map((servicio) => {
    const li = document.createElement("li");
    li.dataset.codigo = servicio.codigo;

    const texto = document.createElement("span");
    const precio = precioSegunEspecie(servicio);

    texto.textContent = precio === null
      ? `${servicio.nombre} - no aplica para esta especie`
      : `${servicio.nombre} - ${formatearPrecio(precio)}`;

    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = "Quitar";

    li.append(texto, boton);

    return li;
  });

  listaPlan.replaceChildren(...elementos);

  planVacio.hidden = plan.length > 0;

  const total = serviciosElegidos.reduce(
    (suma, servicio) => suma + (precioSegunEspecie(servicio) ?? 0),
    0
  );

  totalPlan.textContent = formatearPrecio(total);
}

// TODO 3.3
tablaServicios.addEventListener("click", (event) => {
  const boton = event.target.closest("button[data-codigo]");

  if (!boton || boton.disabled) {
    return;
  }

  const codigo = boton.dataset.codigo;

  if (!plan.includes(codigo)) {
    plan.push(codigo);
    pintarTabla();
    pintarPlan();
  }
});

// TODO 3.4
listaPlan.addEventListener("click", (event) => {
  const boton = event.target.closest("button");

  if (!boton) {
    return;
  }

  const li = boton.closest("li");
  const codigo = li.dataset.codigo;
  const posicion = plan.indexOf(codigo);

  if (posicion !== -1) {
    plan.splice(posicion, 1);
    pintarTabla();
    pintarPlan();
  }
});

// =====================================================================
// PASO 4 - SOLICITUD CON VALIDACION
// =====================================================================

// TODO 4.1
const dueno = formSolicitud.elements.dueno;
const correo = formSolicitud.elements.correo;
const mascota = formSolicitud.elements.mascota;
const fecha = formSolicitud.elements.fecha;

const campos = [dueno, correo, mascota, fecha];

// TODO 4.2
function mensajePara(campo) {
  const validez = campo.validity;

  if (validez.valueMissing) {
    return "Este campo es obligatorio.";
  }

  if (validez.typeMismatch) {
    return "Escribe un correo electrónico válido.";
  }

  if (validez.tooShort) {
    return `Escribe al menos ${campo.minLength} caracteres.`;
  }

  if (validez.customError) {
    return campo.validationMessage;
  }

  return "";
}

// TODO 4.3
function mostrarError(campo) {
  const mensaje = document.querySelector(`#error-${campo.id}`);

  mensaje.textContent = mensajePara(campo);
  campo.classList.toggle("invalido", !campo.validity.valid);
}

// TODO 4.4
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

// TODO 4.5
formSolicitud.addEventListener("input", (event) => {
  const campo = event.target;

  if (!campos.includes(campo)) {
    return;
  }

  if (campo === fecha) {
    revisarFecha();
  }

  mostrarError(campo);
});

// TODO 4.6
formSolicitud.addEventListener("submit", (event) => {
  event.preventDefault();

  revisarFecha();

  campos.forEach(mostrarError);

  if (!formSolicitud.checkValidity()) {
    const primerInvalido = campos.find(
      (campo) => !campo.validity.valid
    );

    primerInvalido.focus();
    resumen.textContent = "Revisa los campos marcados antes de enviar.";
    return;
  }

  if (plan.length === 0) {
    resumen.textContent =
      "Agrega al menos un servicio a tu plan antes de enviar.";
    return;
  }

  const datos = Object.fromEntries(new FormData(formSolicitud));

  const solicitud = {
    ...datos,
    especie: filtroEspecie.value,
    servicios: [...plan],
    total: totalPlan.textContent
  };

  console.log(solicitud);

  resumen.textContent =
    `Gracias, ${dueno.value}. Recibimos la solicitud para ${mascota.value}. ` +
    `El total estimado es ${totalPlan.textContent}.`;

  formSolicitud.reset();

  campos.forEach((campo) => {
    campo.setCustomValidity("");
    mostrarError(campo);
  });
});

// =====================================================================
// INICIO
// =====================================================================

llenarCategorias();
pintarTabla();
pintarPlan();
