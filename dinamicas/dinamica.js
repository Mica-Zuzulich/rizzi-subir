/*Cuando presiono CLICK .button, .nav TOGGLE 'activo'*/
var button = document.querySelector('.button');
var nav = document.querySelector('.nav');
button.addEventListener('click', function () {
    nav.classList.toggle('activo');
});

// Selecciono elementos
var button = document.querySelector('.button-nav');
var nav = document.querySelector('.nav');
var ul = document.querySelector('.ul-menu-grande');

// Abrir/cerrar al presionar el botón
button.addEventListener('click', function (e) {
  e.stopPropagation(); // Evita que el clic del botón se propague al nav
  nav.classList.toggle('activo-grande');
  ul.classList.toggle('activo-grande');
});

// Cerrar al hacer clic en cualquier parte del menú
nav.addEventListener('click', function () {
  nav.classList.remove('activo-grande');
  ul.classList.remove('activo-grande');
});


var counter = 1;
setInterval(function(){
  document.getElementById('radio' + counter).checked = true;
  counter++;
  if(counter > 4){
    counter = 1;
  }
}, 5000);




window.addEventListener("scroll", function(){
  var header = document.querySelector("header");
  header.classList.toggle("header-abajo",window.scrollY>0)

  var flecha = document.querySelector('.boton-inicio');
  flecha.classList.toggle("boton-inicio-inactivo" , this.window.scrollY>0)
});
//-----------------------Para Formulario---------------------------------------------
//-----------------------------------------------------------------------------------

/*
const cajas = document.querySelectorAll(".caja");
const modal = document.querySelector(".modal");
const textoModal = document.getElementById("textoModal");
const cerrar = document.querySelector(".cerrar");

cajas.forEach(caja => {
  caja.addEventListener("click", () => {
    const texto = caja.getAttribute("data-texto");
    textoModal.textContent = texto;
    modal.classList.add("activo");
  });
});

cerrar.addEventListener("click", () => {
  modal.classList.remove("activo");
});

modal.addEventListener("click", e => {
  if (e.target === modal) modal.classList.remove("activo");
});
*/

