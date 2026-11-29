(() => {
  const raiz = document.documentElement;
  const clave = "objetos-perdidos.tema";
  try {
    raiz.dataset.tema =
      localStorage.getItem(clave) === "oscuro" ? "oscuro" : "claro";
  } catch {
    raiz.dataset.tema = "claro";
  }
  document.addEventListener("DOMContentLoaded", () => {
    const boton = document.getElementById("tema");
    const actualizar = () =>
      boton.setAttribute(
        "aria-pressed",
        String(raiz.dataset.tema === "oscuro"),
      );
    actualizar();
    boton.addEventListener("click", () => {
      raiz.dataset.tema = raiz.dataset.tema === "oscuro" ? "claro" : "oscuro";
      actualizar();
      try {
        localStorage.setItem(clave, raiz.dataset.tema);
      } catch {
        // El cambio sigue disponible en esta página si el navegador bloquea el almacenamiento.
      }
    });
  });
})();
