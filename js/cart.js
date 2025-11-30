// cart.js - store cart in localStorage under key "shop_cart"
const Cart = (function () {
  const KEY = "shop_cart";

  function _get() {
    return JSON.parse(localStorage.getItem(KEY) || "[]"); // array of items
  }

  function _set(arr) {
    localStorage.setItem(KEY, JSON.stringify(arr));
  }

  function add(item) {
    const cart = _get();
    // try to merge by id
    const idx = cart.findIndex(i => i.id === item.id);
    if (idx >= 0) {
      cart[idx].qty = (cart[idx].qty || 1) + 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    _set(cart);
    return cart;
  }

  function remove(id) {
    let cart = _get();
    cart = cart.filter(i => i.id !== id);
    _set(cart);
    return cart;
  }

  function clear() {
    localStorage.removeItem(KEY);
  }

  function items() {
    return _get();
  }

  function count() {
    return _get().reduce((s, it) => s + (it.qty || 1), 0);
  }

  function total() {
    return _get().reduce((s, it) => s + (it.price || 0) * (it.qty || 1), 0);
  }

  return { add, remove, clear, items, count, total };
})();

// UI helpers for cart (updates elements in index.html)
document.addEventListener("DOMContentLoaded", () => {
  function renderCart() {
    const cartCountEl = document.getElementById("cartCount");
    const cartBox = document.getElementById("cartBox") || document.getElementById("cartItems");
    if (cartCountEl) cartCountEl.textContent = Cart.count();
    if (!cartBox) return;
    const cartItems = Cart.items();
    if (cartItems.length === 0) {
      cartBox.innerHTML = '<p class="muted">Cart is empty</p>';
      return;
    }
    cartBox.innerHTML = cartItems.map((it, idx) => `
      <div class="cart-row">
        <div>
          <strong>${it.name}</strong>
          <div class="muted">₹${(it.price||0).toFixed(2)} × ${it.qty}</div>
        </div>
        <div>
          <button class="btn ghost small remove-btn" data-id="${it.id}">Remove</button>
        </div>
      </div>
    `).join("") + `<div style="margin-top:8px"><strong>Total: ₹${Cart.total().toFixed(2)}</strong></div>`;
    // hook remove buttons
    cartBox.querySelectorAll(".remove-btn").forEach(b => {
      b.addEventListener("click", e => {
        const id = Number(e.currentTarget.dataset.id);
        Cart.remove(id);
        renderCart();
      });
    });
  }

  // expose for other scripts
  window.renderCart = renderCart;
  window.addToCart = (id, name, price) => {
    Cart.add({ id, name, price });
    renderCart();
  };
  window.clearCart = () => {
    Cart.clear();
    renderCart();
  };
  window.checkout = () => {
    if (!Cart.count()) return alert("Cart empty");
    // simple simulation
    alert("Checkout simulated. Thank you!");
    Cart.clear();
    renderCart();
  };

  renderCart();
});
