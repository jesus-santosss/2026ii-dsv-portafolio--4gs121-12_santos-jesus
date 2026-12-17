
"use strict";

// =====================================================================
// SERVICIOS CARGADOS DESDE JSON
// =====================================================================

let SERVICIOS = [];

// =====================================================================
// REFERENCIAS DEL DOM
// =====================================================================

const estadoCarga = document.querySelector("#estado-carga");
const mensajeCarga = document.querySelector("#mensaje-carga");
const btnReintentar = document.querySelector("#btn-reintentar");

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
// ESTADOS DE CARGA
// =====================================================================

function mostrarEstado(mensaje, mostrarBoton = false) {
  estadoCarga.hidden = false;
  mensajeCarga.textContent = mensaje;
  btnReintentar.hidden = !mostrarBoton;
}

function ocultarEstado() {
  estadoCarga.hidden = true;
  btnReintentar.hidden = true;
}

// =====================================================================
// CARGAR SERVICIOS CON FETCH
// =====================================================================

async function cargarServicios() {
  mostrarEstado("Cargando servicios...");

  btnReintentar.disabled = true;

  let cargaExitosa = false;

  try {
    const respuesta = await fetch("data/servicios.json");

    if (!respuesta.ok) {
      if (respuesta.status === 404) {
        throw new Error(
          "No se encontró el archivo servicios.json. Verifica su ubicación."
        );
      }

      throw new Error(
        `Error al cargar los servicios. Código: ${respuesta.status}.`
      );
    }

    let datos;

    try {
      datos = await respuesta.json();
    } catch (error) {
      throw new Error(
        "El archivo JSON tiene un formato inválido. Revisa su contenido."
      );
    }

    if (
      !Array.isArray(datos) ||
      datos.length === 0 ||
      !datos.every((servicio) =>
        servicio &&
        typeof servicio.codigo === "string" &&
        typeof servicio.nombre === "string" &&
        typeof servicio.categoria === "string" &&
        (typeof servicio.precioPerro === "number" ||
          servicio.precioPerro === null) &&
        (typeof servicio.precioGato === "number" ||
          servicio.precioGato === null) &&
        typeof servicio.duracionMin === "number"
      )
    ) {
      throw new Error(
        "Los datos del archivo JSON no tienen la estructura esperada."
      );
    }

    SERVICIOS = datos;

    llenarCategorias();
    pintarTabla();
    pintarPlan();

    cargaExitosa = true;

    ocultarEstado();

    console.log("Servicios cargados correctamente:", SERVICIOS);

  } catch (error) {
    console.error("Error al cargar los servicios:", error);

    mostrarEstado(
      `No se pudieron cargar los servicios. ${error.message}`,
      true
    );

  } finally {
    btnReintentar.disabled = false;

    if (!cargaExitosa) {
      btnReintentar.hidden = false;
    }
  }
}

// =====================================================================
// CREAR FILAS DE LA TABLA
// =====================================================================

function crearCelda(texto, clase) {
  const td = document.createElement("td");

  td.textContent = texto;

  if (clase) {
    td.classList.add(clase);
  }

  return td;
}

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
  boton.textContent = plan.includes(servicio.codigo)
    ? "En el plan"
    : "Agregar";

  boton.dataset.codigo = servicio.codigo;
  boton.disabled = plan.includes(servicio.codigo);

  celdaAccion.append(boton);
  fila.append(celdaAccion);

  return fila;
}

// =====================================================================
// FILTRAR Y PINTAR TABLA
// =====================================================================

function pintarTabla() {
  if (SERVICIOS.length === 0) {
    return;
  }

  const categoria = filtroCategoria.value;
  const texto = buscar.value.trim().toLowerCase();

  const filtrados = SERVICIOS.filter((servicio) => {
    const coincideCategoria =
      categoria === "todas" ||
      servicio.categoria === categoria;

    const coincideTexto =
      servicio.nombre.toLowerCase().includes(texto);

    return coincideCategoria && coincideTexto;
  });

  tablaServicios.replaceChildren(...filtrados.map(crearFila));

  sinResultados.hidden = filtrados.length !== 0;
}

// =====================================================================
// FILTROS
// =====================================================================

function llenarCategorias() {
  const categorias = [
    ...new Set(SERVICIOS.map((servicio) => servicio.categoria))
  ];

  const opciones = categorias.map((categoria) => {
    const opcion = document.createElement("option");

    opcion.value = categoria;
    opcion.textContent = categoria;

    return opcion;
  });

  filtroCategoria.replaceChildren(
    new Option("Todas las categorías", "todas"),
    ...opciones
  );
}

filtroCategoria.addEventListener("change", pintarTabla);

buscar.addEventListener("input", pintarTabla);

filtroEspecie.addEventListener("change", pintarPlan);

// =====================================================================
// MI PLAN
// =====================================================================

function precioSegunEspecie(servicio) {
  if (filtroEspecie.value === "perro") {
    return servicio.precioPerro;
  }

  return servicio.precioGato;
}

function pintarPlan() {
  if (SERVICIOS.length === 0) {
    return;
  }

  const serviciosElegidos = plan.map((codigo) =>
    SERVICIOS.find((servicio) => servicio.codigo === codigo)
  ).filter(Boolean);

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
    (suma, servicio) =>
      suma + (precioSegunEspecie(servicio) ?? 0),
    0
  );

  totalPlan.textContent = formatearPrecio(total);
}

// =====================================================================
// AGREGAR SERVICIOS AL PLAN
// =====================================================================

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

// =====================================================================
// QUITAR SERVICIOS DEL PLAN
// =====================================================================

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
// SOLICITUD Y VALIDACION
// =====================================================================

const dueno = formSolicitud.elements.dueno;
const correo = formSolicitud.elements.correo;
const mascota = formSolicitud.elements.mascota;
const fecha = formSolicitud.elements.fecha;

const campos = [dueno, correo, mascota, fecha];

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

function mostrarError(campo) {
  const mensaje = document.querySelector(`#error-${campo.id}`);

  mensaje.textContent = mensajePara(campo);

  campo.classList.toggle(
    "invalido",
    !campo.validity.valid
  );
}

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

// =====================================================================
// VALIDAR MIENTRAS SE ESCRIBE
// =====================================================================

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

// =====================================================================
// ENVIAR SOLICITUD
// =====================================================================

formSolicitud.addEventListener("submit", (event) => {
  event.preventDefault();

  revisarFecha();

  campos.forEach(mostrarError);

  if (!formSolicitud.checkValidity()) {
    const primerInvalido = campos.find(
      (campo) => !campo.validity.valid
    );

    primerInvalido.focus();

    resumen.textContent =
      "Revisa los campos marcados antes de enviar.";

    return;
  }

  if (plan.length === 0) {
    resumen.textContent =
      "Agrega al menos un servicio a tu plan antes de enviar.";

    return;
  }

  const datos = Object.fromEntries(
    new FormData(formSolicitud)
  );

  const solicitud = {
    ...datos,
    especie: filtroEspecie.value,
    servicios: [...plan],
    total: totalPlan.textContent
  };

  console.log("Solicitud recibida:", solicitud);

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
// REINTENTAR CARGA
// =====================================================================

btnReintentar.addEventListener("click", cargarServicios);

// =====================================================================
// INICIO DEL PROGRAMA
// =====================================================================

cargarServicios();
