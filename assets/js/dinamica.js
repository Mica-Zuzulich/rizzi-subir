const cajas = document.querySelectorAll(".caja-explicacion");
const contenedor = document.querySelector(".bloque-explicacion");
const detalle = document.querySelector(".detalle");
const detalleTexto = document.getElementById("detalle-texto");
const cerrar = document.querySelector(".cerrar");

cajas.forEach(caja => {
  caja.addEventListener("click", () => {
    const info = caja.getAttribute("data-info");
    detalleTexto.textContent = info;
    contenedor.classList.add("activo");
  });
});

cerrar.addEventListener("click", () => {
  contenedor.classList.remove("activo");
});


const menuBtn = document.querySelector(".button"); // tu botón ya colocado
const menu = document.getElementById("menu");
const closeBtn = document.getElementById("close");

menuBtn.addEventListener("click", () => {
  menu.classList.add("activo");
});

closeBtn.addEventListener("click", () => {
  menu.classList.remove("activo");
});

window.addEventListener("scroll", function(){
  var header = document.querySelector("header");
  header.classList.toggle("header-abajo",window.scrollY>0)

  var flecha = document.querySelector('.boton-inicio');
  flecha.classList.toggle("boton-inicio-inactivo" , this.window.scrollY>0)
});