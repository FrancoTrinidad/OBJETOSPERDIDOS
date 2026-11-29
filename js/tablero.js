"use strict";
const $ = (id) => document.getElementById(id);
const campus = [17.5368, -99.4956];
const api = "./php/reportes.php";
const form = $("form");
const editor = $("editor");
const details = $("details");
let reports = [];
let selectedType = "Todos";
let pickMap, selectedPoint, pickMarker;

const confirmacion = $("confirmar-borrado");
let reportePendiente = null;
let borrando = false;

function avisar(titulo, mensaje, advertencia = false) {
  const aviso = $("notice");
  aviso.classList.toggle("warning", advertencia);
  aviso.querySelector(".notice-icon").textContent = advertencia ? "!" : "✓";
  aviso.hidden = false;
  $("notice-title").textContent = titulo;
  $("notice-body").textContent = mensaje;
}
$("dismiss-notice").onclick = () => {
  $("notice").hidden = true;
};

function confirmarBorrado(report) {
  reportePendiente = report;
  $("borrar-nombre").textContent = report.nombre;
  $("borrar-lugar").textContent = report.tipo + " · " + report.lugar;
  $("borrar-descripcion").textContent = Number(report.con_foto)
    ? "El reporte y su foto se retirarán del tablero de forma permanente."
    : "El reporte se retirará del tablero de forma permanente.";
  $("borrar-error").textContent = "";
  confirmacion.showModal();
  $("cancelar-borrado").focus();
}
$("cancelar-borrado").onclick = () => confirmacion.close();
confirmacion.addEventListener("cancel", (e) => {
  if (borrando) e.preventDefault();
});
confirmacion.addEventListener("close", () => {
  reportePendiente = null;
});
$("ejecutar-borrado").onclick = async () => {
  if (borrando || !reportePendiente) return;
  const report = reportePendiente;
  const aceptar = $("ejecutar-borrado");
  borrando = true;
  aceptar.disabled = $("cancelar-borrado").disabled = true;
  aceptar.textContent = "Eliminando…";
  $("borrar-error").textContent = "";
  try {
    const res = await fetch(api + "?id=" + encodeURIComponent(report.id), {
      method: "DELETE",
      headers: { "X-Tablero": "1" },
    });
    if (res.status === 401) {
      confirmacion.close();
      mostrarAcceso();
      return;
    }
    if (!res.ok) throw Error((await res.json()).error);
    confirmacion.close();
    details.close();
    avisar(
      "Publicación eliminada",
      "Se retiró «" + report.nombre + "» del tablero.",
    );
    await refresh();
    $("search").focus({ preventScroll: true });
  } catch (err) {
    $("borrar-error").textContent =
      err instanceof TypeError
        ? "Comprueba la conexión y vuelve a intentarlo."
        : err.message;
  } finally {
    borrando = false;
    aceptar.disabled = $("cancelar-borrado").disabled = false;
    aceptar.textContent = "Eliminar publicación";
  }
};

function createMap(id, center) {
  const map = L.map(id).setView(center, 17);
  const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    referrerPolicy: "strict-origin-when-cross-origin",
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  tiles.on("tileerror", () => {
    avisar(
      "Mapa incompleto",
      "Comprueba tu conexión para cargar las calles.",
      true,
    );
  });
  return map;
}
const map = createMap("map", campus);
const markers = L.layerGroup().addTo(map);
const text = (tag, value, className) => {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
};
function dateLabel(value) {
  return new Date(value + "T12:00:00").toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function objectPhoto(report) {
  const img = document.createElement("img");
  img.src = api + "?foto=" + encodeURIComponent(report.id);
  img.alt = report.nombre;
  img.loading = "lazy";
  return img;
}
function showDetail(report) {
  const body = $("detailbody");
  body.replaceChildren();
  if (Number(report.con_foto)) body.append(objectPhoto(report));
  body.append(
    text("span", report.tipo, "type " + report.tipo.toLowerCase()),
    text("h3", report.nombre),
    text("p", report.lugar + " · " + dateLabel(report.fecha)),
    text("p", report.descripcion),
  );
  if (report.telefono) {
    const contact = text("a", "Llamar al " + report.telefono, "contact");
    contact.href = "tel:" + report.telefono.replace(/[^+0-9]/g, "");
    body.append(contact);
  }
  const locate = text("button", "Ver ubicación");
  locate.onclick = () => {
    details.close();
    $("map").scrollIntoView({ block: "center" });
    map.setView([report.lat, report.lng], 18);
    L.popup()
      .setLatLng([report.lat, report.lng])
      .setContent(text("strong", report.nombre))
      .openOn(map);
  };
  body.append(locate);
  if (Number(report.propio)) {
    const eliminar = text("button", "Eliminar mi publicación", "eliminar");
    eliminar.onclick = () => confirmarBorrado(report);
    body.append(eliminar);
  }
  details.showModal();
}
function render() {
  const needle = $("search").value.trim().toLocaleLowerCase("es");
  const visible = reports.filter(
    (r) =>
      (selectedType === "Todos" || selectedType === r.tipo + "s") &&
      [r.nombre, r.lugar, r.descripcion]
        .join(" ")
        .toLocaleLowerCase("es")
        .includes(needle),
  );
  $("count").value = visible.length;
  markers.clearLayers();
  $("list").replaceChildren();
  for (const r of visible) {
    const marker = L.marker([r.lat, r.lng], {
      title: r.nombre,
      alt: r.nombre,
      icon: L.divIcon({
        className: "pin " + (r.tipo === "Perdido" ? "lost" : ""),
        iconSize: [20, 20],
      }),
    }).addTo(markers);
    marker.on("click", () => showDetail(r));
    const row = text("button", "", "row");
    const summary = document.createElement("div");
    summary.append(
      text("span", r.tipo, "type " + r.tipo.toLowerCase()),
      text("strong", r.nombre),
      text("span", r.lugar + " · " + dateLabel(r.fecha), "meta"),
    );
    row.append(
      Number(r.con_foto) ? objectPhoto(r) : text("span", "⌖", "thumb"),
      summary,
    );
    row.onclick = () => showDetail(r);
    $("list").append(row);
  }
  if (!visible.length) {
    const empty = text("div", "", "empty");
    empty.append(
      text(
        "strong",
        reports.length ? "Sin coincidencias" : "Aún no hay reportes",
      ),
      text(
        "p",
        reports.length
          ? "Prueba con otro término o filtro."
          : "Los objetos que se publiquen aparecerán aquí.",
      ),
    );
    $("list").append(empty);
  }
}
let loaded = false;
async function refresh() {
  try {
    const res = await fetch(api, { cache: "no-store" });
    if (res.status === 401) {
      mostrarAcceso();
      return;
    }
    if (!res.ok) throw Error();
    reports = await res.json();
    loaded = true;
    render();
  } catch {
    loaded = false;
    markers.clearLayers();
    $("count").value = "—";
    const msg = text("div", "", "empty");
    const retry = text("button", "Reintentar");
    retry.onclick = refresh;
    msg.append(text("p", "No se pudo consultar la base de datos."), retry);
    $("list").replaceChildren(msg);
  }
}
function selectPoint(latlng) {
  selectedPoint = L.latLng(latlng);
  if (pickMarker) pickMarker.remove();
  pickMarker = L.circleMarker(selectedPoint, {
    color: "#2455aa",
    radius: 8,
    fillOpacity: 0.8,
  }).addTo(pickMap);
  $("coords").textContent =
    selectedPoint.lat.toFixed(5) + ", " + selectedPoint.lng.toFixed(5);
}
function newReport(point) {
  form.reset();
  $("error").textContent = "";
  const localDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  form.elements.fecha.value = form.elements.fecha.max = localDate;
  editor.showModal();
  editor.scrollTop = 0;
  if (!pickMap) {
    pickMap = createMap("pick", campus);
    pickMap.on("click", (e) => selectPoint(e.latlng));
  }
  pickMap.invalidateSize().setView(point || map.getCenter(), map.getZoom());
  selectedPoint = null;
  if (pickMarker) pickMarker.remove();
  $("coords").textContent = "Selecciona un punto.";
  if (point) selectPoint(point);
}
$("center").onclick = () => map.setView(campus, 17);
$("new").onclick = () => newReport(null);
$("usecenter").onclick = () => selectPoint(pickMap.getCenter());
map.on("click", (e) => newReport(e.latlng));
document
  .querySelectorAll("[data-close]")
  .forEach((btn) => (btn.onclick = () => btn.closest("dialog").close()));
$("filters").onclick = (e) => {
  if (e.target.tagName !== "BUTTON") return;
  selectedType = e.target.textContent;
  for (const b of $("filters").children)
    b.setAttribute("aria-pressed", b === e.target);
  if (loaded) render();
};
$("search").oninput = () => {
  if (loaded) render();
};
form.onsubmit = async (e) => {
  e.preventDefault();
  const error = $("error");
  if (!selectedPoint) {
    error.textContent = "Selecciona la ubicación del objeto.";
    return;
  }
  if (form.elements.foto.files[0]?.size > 5 * 1024 * 1024) {
    error.textContent = "La foto debe pesar hasta 5 MB.";
    return;
  }
  const data = new FormData(form);
  data.set("lat", selectedPoint.lat);
  data.set("lng", selectedPoint.lng);
  const submit = form.querySelector("[type=submit]");
  submit.disabled = true;
  error.textContent = "";
  try {
    const res = await fetch(api, {
      method: "POST",
      headers: { "X-Tablero": "1" },
      body: data,
    });
    if (res.status === 401) {
      mostrarAcceso();
      return;
    }
    const result = await res.json();
    if (!res.ok) throw Error(result.error || "No se pudo publicar.");
    editor.close();
    $("search").value = "";
    $("filters").firstElementChild.click();
    map.setView(selectedPoint, 17);
    avisar(
      "Reporte publicado",
      "Ya puedes consultar «" +
        data.get("nombre") +
        "» en el mapa y en el tablón.",
    );
    await refresh();
  } catch (err) {
    error.textContent =
      err.message || "Comprueba tu conexión e inténtalo de nuevo.";
  } finally {
    submit.disabled = false;
  }
};
const cuenta = $("form-cuenta");
const cuentaApi = "./php/cuenta.php";
let registrar = false;

function cambiarModo(nuevo) {
  registrar = nuevo;
  $("titulo-acceso").textContent = nuevo
    ? "Registrar cuenta"
    : "Iniciar sesión";
  cuenta.querySelector('[type="submit"]').textContent = nuevo
    ? "Registrar cuenta"
    : "Entrar";
  $("cambiar-acceso").textContent = nuevo ? "Ya tengo cuenta" : "Registrarme";
  cuenta.elements.clave.autocomplete = nuevo
    ? "new-password"
    : "current-password";
  cuenta.elements.clave.value = "";
  $("mensaje-cuenta").textContent = "";
}
function mostrarAcceso() {
  editor.close();
  details.close();
  reports = [];
  loaded = false;
  markers.clearLayers();
  $("list").replaceChildren();
  $("detailbody").replaceChildren();
  $("tablero").hidden = true;
  $("salir").hidden = true;
  $("acceso").hidden = false;
  cuenta.reset();
  cambiarModo(false);
}
async function mostrarTablero() {
  cuenta.reset();
  $("acceso").hidden = true;
  $("tablero").hidden = false;
  $("salir").hidden = false;
  $("notice").hidden = true;
  map.invalidateSize().setView(campus, 17);
  await refresh();
}
async function enviarCuenta(datos) {
  const res = await fetch(cuentaApi, {
    method: "POST",
    headers: { "X-Tablero": "1" },
    body: datos,
  });
  const result = await res.json();
  if (!res.ok) throw Error(result.error || "No se completó la solicitud.");
  return result;
}
$("cambiar-acceso").onclick = () => cambiarModo(!registrar);
cuenta.onsubmit = async (e) => {
  e.preventDefault();
  const datos = new FormData(cuenta);
  datos.set("accion", registrar ? "registrar" : "entrar");
  const submit = cuenta.querySelector('[type="submit"]');
  submit.disabled = true;
  try {
    await enviarCuenta(datos);
    await mostrarTablero();
  } catch (error) {
    $("mensaje-cuenta").textContent = error.message;
  } finally {
    submit.disabled = false;
  }
};
$("salir").onclick = async () => {
  try {
    await enviarCuenta(new URLSearchParams({ accion: "salir" }));
    mostrarAcceso();
  } catch {
    avisar(
      "Sesión abierta",
      "No se pudo cerrar la sesión. Vuelve a intentarlo.",
      true,
    );
  }
};
async function iniciarTablero() {
  try {
    const respuesta = await fetch(cuentaApi, { cache: "no-store" });
    if (!respuesta.ok) throw Error();
    if ((await respuesta.json()).correo) await mostrarTablero();
    else mostrarAcceso();
  } catch {
    mostrarAcceso();
    $("mensaje-cuenta").textContent =
      "No se pudo consultar la sesión. Comprueba la conexión.";
  }
}
iniciarTablero();
