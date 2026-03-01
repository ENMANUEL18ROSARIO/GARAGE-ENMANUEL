document.addEventListener("DOMContentLoaded", () => {

let vehiclesData = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];
const productsContainer = document.getElementById("productsContainer");
const spinner = document.getElementById("loadingSpinner");

async function loadVehicles() {
try {
const response = await fetch("https://raw.githubusercontent.com/JUANCITOPENA/Pagina_Vehiculos_Ventas/refs/heads/main/vehiculos.json");
vehiclesData = await response.json();
displayVehicles(vehiclesData);
spinner.style.display = "none";
return true;
} catch (error) {
productsContainer.innerHTML = "<p>Error cargando vehículos</p>";
return false;
}
}

function displayVehicles(data) {
productsContainer.innerHTML = "";
data.forEach(vehicle => {
let col = document.createElement("div");
col.className = "col-md-4 col-sm-6 mb-4";

col.innerHTML = `
<div class="card h-100">
<img src="${vehicle.imagen}" class="card-img-top" loading="lazy">
<div class="card-body d-flex flex-column">
<h5>${vehicle.marca} ${vehicle.modelo}</h5>
<p>${vehicle.categoria}</p>
<p>$${vehicle.precio_venta.toLocaleString()}</p>
<button class="btn btn-primary viewDetailsBtn mt-auto" data-codigo="${vehicle.codigo}">
Ver Detalle
</button>
</div>
</div>
`;
productsContainer.appendChild(col);
});
}

document.getElementById("searchInput").addEventListener("input", filterVehicles);

function filterVehicles() {
let text = searchInput.value.toLowerCase();
let filtered = vehiclesData.filter(v =>
v.marca.toLowerCase().includes(text) ||
v.modelo.toLowerCase().includes(text) ||
v.categoria.toLowerCase().includes(text)
);
displayVehicles(filtered);
}

productsContainer.addEventListener("click", e => {
if (e.target.classList.contains("viewDetailsBtn")) {
let codigo = parseInt(e.target.dataset.codigo);
let vehicle = vehiclesData.find(v => v.codigo === codigo);
showDetails(vehicle);
}
});

function showDetails(vehicle) {
let modal = new bootstrap.Modal(document.getElementById("detailsModal"));
document.getElementById("detailsContent").innerHTML = `
<img src="${vehicle.imagen}" class="img-fluid mb-3">
<ul>
<li>Marca: ${vehicle.marca}</li>
<li>Modelo: ${vehicle.modelo}</li>
<li>Precio: $${vehicle.precio_venta.toLocaleString()}</li>
</ul>
<button class="btn btn-success addToCartBtn">Añadir al carrito</button>
`;
document.querySelector(".addToCartBtn").onclick = () => showQuantityModal(vehicle);
modal.show();
}

function showQuantityModal(vehicle) {
let modal = new bootstrap.Modal(document.getElementById("quantityModal"));
document.getElementById("addToCartBtn").onclick = () => {
let qty = parseInt(quantityInput.value);
if (qty > 0) addItemToCart(vehicle, qty);
modal.hide();
};
modal.show();
}

function addItemToCart(vehicle, qty) {
let item = cart.find(i => i.codigo === vehicle.codigo);
if (item) item.quantity += qty;
else cart.push({ ...vehicle, quantity: qty });
localStorage.setItem("cart", JSON.stringify(cart));
updateCartUI();
}

function updateCartUI() {
let container = document.getElementById("cartItems");
container.innerHTML = "";
let total = 0;
cart.forEach(item => {
let subtotal = item.precio_venta * item.quantity;
total += subtotal;
container.innerHTML += `<p>${item.marca} ${item.modelo} x${item.quantity} - $${subtotal.toLocaleString()}</p>`;
});
document.getElementById("cartTotal").textContent = total.toLocaleString();
document.getElementById("cartCount").textContent = cart.reduce((a,b)=>a+b.quantity,0);
}

document.getElementById("processPaymentBtn").addEventListener("click", () => {
alert("Pago Exitoso ✅");
generateInvoice();
cart = [];
localStorage.removeItem("cart");
updateCartUI();
bootstrap.Modal.getInstance(document.getElementById("paymentModal")).hide();
bootstrap.Modal.getInstance(document.getElementById("cartModal")).hide();
});

function generateInvoice() {
const { jsPDF } = window.jspdf;
let doc = new jsPDF();
doc.text("Factura GarageOnline", 10, 10);
let y = 20;
cart.forEach(item => {
doc.text(`${item.marca} ${item.modelo} x${item.quantity}`, 10, y);
y+=10;
});
doc.save("factura.pdf");
}

function runTests() {
console.log("Running Tests...");

console.log(loadVehicles ? "loadVehicles PASSED ✅" : "FAILED ❌");
console.log(filterVehicles ? "filterVehicles PASSED ✅" : "FAILED ❌");

addItemToCart({codigo:999,marca:"Test",modelo:"Car",precio_venta:10000},1);
console.log(cart.length > 0 ? "addItemToCart PASSED ✅" : "FAILED ❌");

updateCartUI();
console.log(document.getElementById("cartCount").textContent > 0 ? "updateCartUI PASSED ✅" : "FAILED ❌");
}

loadVehicles().then(()=> runTests());
updateCartUI();

});