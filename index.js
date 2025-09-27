// ================================
// DukaHuru.js
// ================================

// ====== Global Variables ======
let salesData = JSON.parse(localStorage.getItem("salesData")) || [];

// Elements
const salesForm = document.getElementById("salesForm");
const salesTableBody = document.getElementById("salesTableBody");
const totalSalesEl = document.getElementById("totalSales");
const todaySalesEl = document.getElementById("todaySales");
const salesCountEl = document.getElementById("salesCount");
const errorMsg = document.getElementById("errorMsg");
const toastMsg = document.getElementById("toastMsg");
const toastText = document.getElementById("toastText");
const searchInput = document.getElementById("searchInput");
const filterDateFrom = document.getElementById("filterDateFrom");
const filterDateTo = document.getElementById("filterDateTo");
const clearFiltersBtn = document.getElementById("clearFilters");

// Sidebar & Theme
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");
const sidebarClose = document.getElementById("sidebarClose");
const sidebarButtons = document.querySelectorAll(".nav-item.nav-link");
const themeToggle = document.getElementById("themeToggle");

// ====== FUNCTIONS ======

// Show Toast
function showToast(message) {
  toastText.textContent = message;
  toastMsg.classList.remove("opacity-0", "pointer-events-none");
  toastMsg.classList.add("opacity-100");
  setTimeout(() => {
    toastMsg.classList.add("opacity-0", "pointer-events-none");
    toastMsg.classList.remove("opacity-100");
  }, 2500);
}

// Save salesData to localStorage
function saveToStorage() {
  localStorage.setItem("salesData", JSON.stringify(salesData));
}

// Calculate and update summary cards
function updateSummaryCards() {
  let total = 0;
  let today = 0;
  const todayDate = new Date().toISOString().split("T")[0];
  
  salesData.forEach(sale => {
    total += sale.amount * sale.price;
    if (sale.date === todayDate) today += sale.amount * sale.price;
  });

  totalSalesEl.textContent = `${total.toLocaleString()} TZS`;
  todaySalesEl.textContent = `${today.toLocaleString()} TZS`;
  salesCountEl.textContent = salesData.length;
}

// Populate sales table
function populateTable(data = salesData) {
  if (data.length === 0) {
    salesTableBody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center py-12 text-gray-500 dark:text-gray-400">
          <i class="fas fa-inbox text-4xl mb-4 block"></i>
          Hakuna mauzo yaliyohifadhiwa bado.
        </td>
      </tr>
    `;
    return;
  }

  salesTableBody.innerHTML = "";
  data.forEach((sale, index) => {
    const row = document.createElement("tr");
    row.classList.add("bg-white", "dark:bg-gray-800", "divide-y", "divide-gray-200", "dark:divide-gray-700");
    row.innerHTML = `
      <td class="px-6 py-3">${index + 1}</td>
      <td class="px-6 py-3">${sale.product}</td>
      <td class="px-6 py-3">${sale.amount}</td>
      <td class="px-6 py-3">${sale.unit}</td>
      <td class="px-6 py-3">${sale.price.toLocaleString()}</td>
      <td class="px-6 py-3">${(sale.amount * sale.price).toLocaleString()}</td>
      <td class="px-6 py-3">${sale.date}</td>
      <td class="px-6 py-3 flex gap-2">
        <button class="text-blue-600 hover:text-blue-800 edit-btn" data-index="${index}">
          <i class="fas fa-edit"></i>
        </button>
        <button class="text-red-600 hover:text-red-800 delete-btn" data-index="${index}">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    `;
    salesTableBody.appendChild(row);
  });

  attachRowListeners();
}

// Attach edit/delete listeners
function attachRowListeners() {
  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const index = btn.dataset.index;
      const sale = salesData[index];
      document.getElementById("productName").value = sale.product;
      document.getElementById("amount").value = sale.amount;
      document.getElementById("price").value = sale.price;
      document.getElementById("saleDate").value = sale.date;
      document.querySelectorAll("input[name='unitType']").forEach(r => {
        r.checked = r.value === sale.unit;
      });
      salesForm.dataset.editIndex = index;
    });
  });

  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const index = btn.dataset.index;
      salesData.splice(index, 1);
      saveToStorage();
      updateSummaryCards();
      populateTable();
      showToast("Mauzo yamefutwa.");
    });
  });
}

// Filter Table
function filterTable() {
  const search = searchInput.value.toLowerCase();
  const from = filterDateFrom.value;
  const to = filterDateTo.value;

  const filtered = salesData.filter(sale => {
    const matchesProduct = sale.product.toLowerCase().includes(search);
    const matchesDateFrom = from ? sale.date >= from : true;
    const matchesDateTo = to ? sale.date <= to : true;
    return matchesProduct && matchesDateFrom && matchesDateTo;
  });

  populateTable(filtered);
}

// Toggle Sidebar
sidebarToggle.addEventListener("click", () => {
  sidebar.classList.toggle("translate-x-0");
  sidebar.classList.toggle("-translate-x-full");
});

sidebarClose.addEventListener("click", () => {
  sidebar.classList.add("-translate-x-full");
  sidebar.classList.remove("translate-x-0");
});

// Theme Toggle
themeToggle.addEventListener("click", () => {
  const htmlEl = document.documentElement;
  htmlEl.classList.toggle("dark");
  localStorage.setItem("theme", htmlEl.classList.contains("dark") ? "dark" : "light");
});

// Apply saved theme
if (localStorage.getItem("theme") === "dark") {
  document.documentElement.classList.add("dark");
}

// Sidebar Active State
sidebarButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    sidebarButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

// Clear Filters
clearFiltersBtn.addEventListener("click", () => {
  searchInput.value = "";
  filterDateFrom.value = "";
  filterDateTo.value = "";
  populateTable();
});

// Sales Form Submit
document.getElementById("saveSale").addEventListener("click", () => {
  const product = document.getElementById("productName").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  const price = parseFloat(document.getElementById("price").value);
  const date = document.getElementById("saleDate").value;
  const unit = document.querySelector("input[name='unitType']:checked").value;

  if (!product || !amount || !price || !date) {
    errorMsg.textContent = "Tafadhali jaza taarifa zote muhimu.";
    errorMsg.classList.remove("hidden");
    return;
  }

  errorMsg.classList.add("hidden");

  const saleData = { product, amount, price, date, unit };

  const editIndex = salesForm.dataset.editIndex;
  if (editIndex !== undefined) {
    salesData[editIndex] = saleData;
    delete salesForm.dataset.editIndex;
    showToast("Mauzo yame-updatewa!");
  } else {
    salesData.push(saleData);
    showToast("Mauzo yamehifadhiwa!");
  }

  saveToStorage();
  updateSummaryCards();
  populateTable();
  salesForm.reset();
});

// Filter Inputs
searchInput.addEventListener("input", filterTable);
filterDateFrom.addEventListener("change", filterTable);
filterDateTo.addEventListener("change", filterTable);

// Initialize
updateSummaryCards();
populateTable();
