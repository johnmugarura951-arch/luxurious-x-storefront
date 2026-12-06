// LUXURIOUS X — Storefront

const SUPABASE_URL = "PASTE_YOUR_SUPABASE_PROJECT_URL_HERE";const SUPABASE_URL = "https://foyjyoqqtpmhhviavyae.supabase.co";
const SUPABASE_ANON_KEY = "PASTE_YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY_HERE";sb_publishable_aTYocVaUjitcXX6KAPyoXQ_4GK_7P6-

const money = value =>
  new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0
  }).format(value || 0);

const escapeHTML = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);

let db;
let products = [];
let categories = [];
let cart = [];
let activeCategory = "all";

const $ = id => document.getElementById(id);

const status = message => {
  $("catalogue-status").textContent = message;
};

function renderProducts() {
  const search = $("search-input").value.toLowerCase();

  const filtered = products.filter(product => {
    const matchesCategory =
      activeCategory === "all" ||
      product.category_id === activeCategory;

    const matchesSearch =
      `${product.name} ${product.description || ""}`
        .toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  if (!filtered.length) {
    $("product-grid").innerHTML =
      "<p>No products found. Please check again later.</p>";
    return;
  }

  $("product-grid").innerHTML = filtered.map(product => `
    <article class="product-card">
      ${
        product.image_url
          ? `<img class="product-image"
              src="${escapeHTML(product.image_url)}"
              alt="${escapeHTML(product.name)}"
              loading="lazy">`
          : `<div class="product-placeholder">LX</div>`
      }
      <div class="product-info">
        <h3>${escapeHTML(product.name)}</h3>
        <p>${escapeHTML(product.description || "")}</p>
        <div class="product-price">${money(product.price_kes)}</div>
        <button class="add-button" data-add="${escapeHTML(product.id)}">
          Add to bag
        </button>
      </div>
    </article>
  `).join("");
}

function renderCategories() {
  $("category-list").innerHTML = `
    <button class="category-chip active" data-category="all">
      All products
    </button>
    ${categories.map(category => `
      <button class="category-chip"
        data-category="${escapeHTML(category.id)}">
        ${escapeHTML(category.name)}
      </button>
    `).join("")}
  `;
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce(
    (sum, item) => sum + item.price_kes * item.quantity, 0
  );

  $("bag-count").textContent = count;
  $("bag-total").textContent = `Total: ${money(total)}`;

  $("bag-items").innerHTML = cart.length
    ? cart.map(item => `
        <div class="bag-row">
          <div>
            <strong>${escapeHTML(item.name)}</strong>
            <br>
            ${item.quantity} × ${money(item.price_kes)}
          </div>
          <button data-remove="${escapeHTML(item.id)}">
            Remove
          </button>
        </div>
      `).join("")
    : '<p class="muted">Your bag is empty.</p>';
}

function openBag() {
  $("bag-panel").classList.add("open");
  $("bag-panel").setAttribute("aria-hidden", "false");
  $("page-shade").classList.add("show");
}

function closeBag() {
  $("bag-panel").classList.remove("open");
  $("bag-panel").setAttribute("aria-hidden", "true");
  $("page-shade").classList.remove("show");
}

async function loadStore() {
  try {
    if (
      SUPABASE_URL.includes("PASTE_") ||
      SUPABASE_ANON_KEY.includes("PASTE_")
    ) {
      status("Please configure the Supabase URL and public key in app.js.");
      return;
    }

    if (!window.supabase) {
      status("Supabase library could not load. Refresh the page.");
      return;
    }

    db = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_ANON_KEY
    );

    const [categoryResult, productResult] = await Promise.all([
      db.from("categories")
        .select("id,name")
        .eq("is_active", true)
        .order("name"),

      db.from("products")
        .select("id,category_id,name,description,image_url,price_kes")
        .eq("product_status", "active")
        .order("name")
    ]);

    if (categoryResult.error) throw categoryResult.error;
    if (productResult.error) throw productResult.error;

    categories = categoryResult.data || [];
    products = productResult.data || [];

    renderCategories();
    renderProducts();

    status(
      products.length
        ? `${products.length} products available`
        : "Our collection is being prepared. Please check again soon."
    );

  } catch (error) {
    console.error("Luxurious X:", error);
    status("We couldn't load the collection. Please refresh and try again.");
  }
}

document.addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    const product = products.find(
      item => item.id === addButton.dataset.add
    );

    if (product) {
      const existing = cart.find(item => item.id === product.id);

      if (existing) {
        existing.quantity++;
      } else {
        cart.push({
          id: product.id,
          name: product.name,
          price_kes: product.price_kes,
          quantity: 1
        });
      }

      renderCart();
      openBag();
    }
  }

  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    cart = cart.filter(
      item => item.id !== removeButton.dataset.remove
    );
    renderCart();
  }

  const categoryButton = event.target.closest("[data-category]");
  if (categoryButton) {
    activeCategory = categoryButton.dataset.category;

    document.querySelectorAll(".category-chip")
      .forEach(button => button.classList.toggle(
        "active",
        button === categoryButton
      ));

    renderProducts();
  }
});

$("search-input").addEventListener("input", renderProducts);
$("bag-toggle").addEventListener("click", openBag);
$("bag-close").addEventListener("click", closeBag);
$("page-shade").addEventListener("click", closeBag);

$("year").textContent = new Date().getFullYear();

renderCart();
loadStore();
