// app.js - load products and render; supports search
async function loadProducts() {
  try {
    const res = await fetch("data/products.json", { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const products = await res.json();
    window.PRODUCTS = products; // keep globally for search
    renderProducts(products);
    attachSearch();
  } catch (err) {
    console.error("Error loading products:", err);
    const container = document.getElementById("products");
    if (container) container.innerHTML = `<p class="muted">Unable to load products. Open DevTools Console for details.</p>`;
  }
}

function renderProducts(products) {
  const container = document.getElementById("products");
  if (!container) return;
  if (!products || products.length === 0) {
    container.innerHTML = '<p class="muted">No products available.</p>';
    return;
  }
  container.innerHTML = products.map(p => `
    <div class="card">
      <img loading="lazy" src="${p.image}" alt="${escapeHtml(p.name || p.title || '')}">
      <h4>${escapeHtml(p.name || p.title)}</h4>
      <p class="muted">${escapeHtml(p.description || '')}</p>
      <p class="muted">₹${(p.price || 0).toFixed(2)}</p>
      <div class="row">
        <button class="btn add" data-id="${p.id}">Add to Cart</button>
        <button class="btn ghost small details" data-id="${p.id}">View</button>
      </div>
    </div>
  `).join("");
  // attach add button handlers
  container.querySelectorAll(".add").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = Number(e.currentTarget.dataset.id);
      const prod = (window.PRODUCTS || []).find(x => Number(x.id) === id);
      if (!prod) return alert("Product not found");
      // use the addToCart function from cart.js
      if (typeof window.addToCart === "function") {
        window.addToCart(prod.id, prod.name || prod.title, prod.price);
      } else {
        alert("Cart is not ready yet.");
      }
    });
  });
}

function attachSearch() {
  const searchInput = document.getElementById("searchInput");
  if (!searchInput) return;
  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    const filtered = (window.PRODUCTS || []).filter(p =>
      (p.name || p.title || "").toLowerCase().includes(q) ||
      (p.description || "").toLowerCase().includes(q)
    );
    renderProducts(filtered);
  });
}

// small helper to prevent HTML injection in text nodes
function escapeHtml(s) {
  if (!s) return "";
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

document.addEventListener("DOMContentLoaded", loadProducts);
