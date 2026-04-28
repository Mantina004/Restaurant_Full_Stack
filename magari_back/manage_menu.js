const addBtn = document.getElementById("addNewDishBtn");
const overlay = document.getElementById("addDishOverlay");
const closeBtn = document.querySelector(".close-btn");
const cancelBtn = document.querySelector(".cancel-btn");

// 👉 Show panel
addBtn.addEventListener("click", function () {
  overlay.style.display = "flex";
  form.reset();
  isEditing = false;
  editingItemId = null;
  imagePreview.innerHTML = `<i class="fa-regular fa-image fa-2x"></i><p>Select icon here</p>`;
});

// 👉 Hide panel on right arrow or cancel
function closePanel() {
  overlay.style.display = "none";
}

closeBtn.addEventListener("click", closePanel);
cancelBtn.addEventListener("click", function (e) {
  e.preventDefault(); // prevent link behavior
  closePanel();
});

// -------------panel fill/add new dish-----------------------------------------------------------------------

const form = document.querySelector(".dish-form");
const tableBody = document.getElementById("menuTableBody");

const imageInput = document.getElementById("dishImageInput");
const imagePreview = document.getElementById("imagePreview");
const triggerImageInput = document.getElementById("triggerImageInput");

let isEditing = false;
let editingItemId = null;
let currentMenu = [];
const API_URL = "http://127.0.0.1:8000/api/menu";

// 🟩 Load from API
window.addEventListener("DOMContentLoaded", () => {
  fetchMenu();
});

function fetchMenu() {
  fetch(API_URL)
    .then(res => res.json())
    .then(data => {
      currentMenu = data;
      renderTable(data);
      updateCategoryCounts(data);
    })
    .catch(err => console.error(err));
}

function renderTable(data) {
  tableBody.innerHTML = "";
  data.forEach(dish => {
    const newRow = document.createElement("tr");
    newRow.dataset.id = dish.item_id;
    
    // Ensure image renders correctly (it might just be a URL or a full tag)
    let productImg = dish.productImg;
    if (!productImg.startsWith('<img')) {
      productImg = `<img src="${productImg}" alt="${dish.name}" style="width:40px; height:40px; border-radius:6px;" />`;
    }

    newRow.innerHTML = `
      <td>${productImg}</td>
      <td>${dish.name}</td>
      <td>${dish.item_id}</td>
      <td>${dish.category}</td>
      <td>Rs. ${dish.price}</td>
      <td>
        <span class="stock-status ${dish.stockClass}">
          ${dish.stockDisplay}
        </span>
      </td>
      <td class="actions">
        <i class="fa-regular fa-pen-to-square edit-btn"></i>
        <i class="fa-solid fa-trash delete-btn"></i>
      </td>
    `;
    tableBody.appendChild(newRow);
  });
}

// 🟦 Trigger upload
triggerImageInput.addEventListener("click", function (e) {
  e.preventDefault();
  imageInput.click();
});

// 🟦 Show preview image
imageInput.addEventListener("change", function () {
  if (imageInput.files && imageInput.files[0]) {
    const reader = new FileReader();
    reader.onload = function (e) {
      imagePreview.innerHTML = `<img src="${e.target.result}" style="width: 50px; height: 50px; border-radius: 6px;" />`;
    };
    reader.readAsDataURL(imageInput.files[0]);
  }
});

// 🟨 Form submit
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = form.querySelector('input[placeholder="Enter dish name"]').value.trim();
  const category = form.querySelectorAll("select")[0].value;
  const price = form.querySelector('input[placeholder="Enter dish price"]').value.trim();
  const stock = form.querySelectorAll("select")[1].value;
  const description = form.querySelector("textarea").value.trim();

  if (!name || !category || !price || !stock) {
    alert("Please fill in all required fields.");
    return;
  }

  if (isNaN(price)) {
    alert("Price must be a valid number.");
    return;
  }

  const itemId = isEditing ? editingItemId : "MAG" + Math.floor(Math.random() * 90000 + 10000);
  const cleanStock = stock.trim().toLowerCase();
  const stockClass = cleanStock === "in stock" ? "instock" : "outofstock";
  const stockDisplay = cleanStock === "in stock" ? "In Stock" : "Out of Stock";

  // 🔵 Image logic
  let productImg = "";
  if (imageInput.files && imageInput.files[0]) {
    const reader = new FileReader();
    reader.onload = function (e) {
      productImg = `<img src="${e.target.result}" alt="${name}" style="width:40px; height:40px; border-radius:6px;" />`;
      saveDish(itemId, name, category, price, stockDisplay, stockClass, description, productImg);
    };
    reader.readAsDataURL(imageInput.files[0]);
  } else {
    const previewImg = imagePreview.querySelector("img");
    if (previewImg) {
      productImg = previewImg.outerHTML;
    } else {
      productImg = `<img src="https://via.placeholder.com/50" alt="${name}" style="width:40px; height:40px; border-radius:6px;" />`;
    }
    saveDish(itemId, name, category, price, stockDisplay, stockClass, description, productImg);
  }
});

function saveDish(itemId, name, category, price, stockDisplay, stockClass, description, productImg) {
  const payload = {
    itemId, name, category, price, stockDisplay, stockClass, description, productImg
  };

  const method = isEditing ? "PUT" : "POST";
  const url = isEditing ? `${API_URL}/${itemId}` : API_URL;

  fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  })
  .then(res => res.json())
  .then(data => {
    closePanel();
    fetchMenu(); // Refresh table
  })
  .catch(err => console.error(err));
}


// 🟥 Edit/Delete
tableBody.addEventListener("click", function (e) {
  const row = e.target.closest("tr");
  const itemId = row?.dataset?.id;

  if (e.target.classList.contains("edit-btn")) {
    const dish = currentMenu.find(d => d.item_id === itemId);
    if (!dish) return;

    isEditing = true;
    editingItemId = itemId;

    form.querySelector('input[placeholder="Enter dish name"]').value = dish.name;
    form.querySelectorAll("select")[0].value = dish.category;
    form.querySelector('input[placeholder="Enter dish price"]').value = dish.price;
    
    // Convert backend value to option value
    let stockVal = dish.stockDisplay.toLowerCase() === "in stock" ? "In Stock" : "Out of Stock";
    form.querySelectorAll("select")[1].value = stockVal;
    
    form.querySelector("textarea").value = dish.description || "";

    let productImg = dish.productImg;
    if (!productImg.startsWith('<img')) {
      productImg = `<img src="${productImg}" alt="${dish.name}" style="width: 50px; height: 50px; border-radius: 6px;" />`;
    }
    imagePreview.innerHTML = productImg;

    document.getElementById("addDishOverlay").style.display = "flex";
  }

  if (e.target.classList.contains("delete-btn")) {
    const confirmDelete = confirm("Are you sure you want to delete this dish?");
    if (!confirmDelete) return;

    fetch(`${API_URL}/${itemId}`, { method: "DELETE" })
      .then(res => res.json())
      .then(data => {
        fetchMenu();
      })
      .catch(err => console.error(err));
  }
});

// ---------------search--------------------------------------------------------------------------------

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", function () {
  const query = searchInput.value.trim().toLowerCase();
  const rows = tableBody.querySelectorAll("tr");

  rows.forEach(row => {
    const name = row.children[1].textContent.toLowerCase(); // product name
    const itemId = row.children[2].textContent.toLowerCase(); // item id

    if (name.includes(query) || itemId.includes(query)) {
      row.style.display = "";
    } else {
      row.style.display = "none";
    }
  });
});

// ----------filter by category--------------------------------------------------------------------------

const categoryCards = document.querySelectorAll(".category-cards .card");

categoryCards.forEach(card => {
  card.addEventListener("click", function () {
    // Remove 'active' class from all cards
    categoryCards.forEach(c => c.classList.remove("active"));
    // Add 'active' class to clicked card
    this.classList.add("active");

    const selectedCategory = this.childNodes[0].textContent.trim().toLowerCase();
    const rows = tableBody.querySelectorAll("tr");

    rows.forEach(row => {
      const rowCategory = row.children[3].textContent.toLowerCase(); // category column

      if (selectedCategory === "all" || rowCategory === selectedCategory) {
        row.style.display = "";
      } else {
        row.style.display = "none";
      }
    });
  });
});

// -------------change item count in category----------------------------------------------------------

function updateCategoryCounts(data) {
  const counts = {
    all: data.length,
    pastas: 0,
    pizza: 0,
    salads: 0,
    dessert: 0
  };

  // Map singular frontend names to plural or vice-versa
  data.forEach(dish => {
    let cat = dish.category.toLowerCase();
    // Normalize category name slightly for counting
    if (cat === "pasta") cat = "pastas";
    if (cat === "salad") cat = "salads";
    
    if (counts[cat] !== undefined) {
      counts[cat]++;
    }
  });

  const categoryCards = document.querySelectorAll(".category-cards .card");

  categoryCards.forEach(card => {
    let categoryName = card.childNodes[0].textContent.trim().toLowerCase();
    if (categoryName === 'pasta') categoryName = 'pastas';
    if (categoryName === 'salad') categoryName = 'salads';

    const span = card.querySelector("span");
    if (counts[categoryName] !== undefined) {
      span.textContent = `${counts[categoryName]} items`;
    }
  });
}
