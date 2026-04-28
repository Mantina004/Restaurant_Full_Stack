document.addEventListener("DOMContentLoaded", () => {
  const allOrdersGrid = document.getElementById("all-orders");
  const searchInput = document.getElementById("searchInput");
  const API_URL = "http://127.0.0.1:8000/api/orders";

  const statusMap = {
    "In Kitchen": {
      label: "In Kitchen",
      dot: "#FFC3C3",
      boxBg: "#FFE5E5",
      tab: "in-process",
      value: "In Kitchen"
    },
    "Cooking": {
      label: "Cooking",
      dot: "#FFEDBE",
      boxBg: "#FFF6D8",
      tab: "in-process",
      value: "Cooking"
    },
    "Out for Delivery": {
      label: "Out for Delivery",
      dot: "#D3B2FF",
      boxBg: "#E3D8FF",
      tab: "completed",
      value: "Out for Delivery"
    },
    "Delivered": {
      label: "Delivered",
      dot: "#B2E8FF",
      boxBg: "#D8F1FF",
      tab: "completed",
      value: "Delivered"
    },
    "Served": {
      label: "Served",
      dot: "#C3E88D",
      boxBg: "#EAF6EA",
      tab: "completed",
      value: "Served"
    },
    "Cancelled": {
      label: "Cancelled",
      dot: "#ccc",
      boxBg: "#eee",
      tab: "cancelled",
      value: "Cancelled"
    }
  };

  let allCards = [];

  // Fetch orders
  function fetchOrders() {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => {
        allOrdersGrid.innerHTML = "";
        allCards = [];
        data.forEach((order, index) => {
          renderOrderCard(order, index + 1);
        });
        const currentTab = document.querySelector(".tab.active")?.dataset.tab || "all";
        filterCardsForTab(currentTab);
      })
      .catch(err => console.error(err));
  }

  function renderOrderCard(order, index) {
    const card = document.createElement("div");
    card.className = "order-card";
    
    // Default to in-kitchen/Pending if status matches
    let statusObj = statusMap[order.status] || statusMap["In Kitchen"];
    
    const itemsHtml = order.items.map(i => 
      `<tr><td>${i.quantity < 10 ? '0'+i.quantity : i.quantity}</td><td>${i.item_name}</td><td>Rs.${i.price}</td></tr>`
    ).join('');

    const formattedDate = new Date(order.created_at).toLocaleDateString([], {weekday: 'long', day: '2-digit', year: 'numeric'});
    const formattedTime = new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

    card.innerHTML = `
      <div class="card-header">
        <div class="left">
          <div class="order-badge">${index < 10 ? '0'+index : index}</div>
          <div class="name-id">
            <div class="customer-name">${order.customer_name || 'Customer'}</div>
            <div class="order-id">${order.order_number}</div>
          </div>
        </div>
        <div class="right">
          <div class="status-box">${statusObj.label}</div>
            <div class="status-note">
              <span class="dot"></span>
              <select class="status-dropdown">
                ${order.order_type === 'dinein' ? `
                  <option value="In Kitchen" ${order.status === 'In Kitchen' ? 'selected' : ''}>In Kitchen</option>
                  <option value="Cooking" ${order.status === 'Cooking' ? 'selected' : ''}>Cooking</option>
                  <option value="Served" ${order.status === 'Served' ? 'selected' : ''}>Served</option>
                ` : `
                  <option value="In Kitchen" ${order.status === 'In Kitchen' ? 'selected' : ''}>In Kitchen</option>
                  <option value="Cooking" ${order.status === 'Cooking' ? 'selected' : ''}>Cooking</option>
                  <option value="Out for Delivery" ${order.status === 'Out for Delivery' ? 'selected' : ''}>Out for Delivery</option>
                  <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                `}
              </select>
            </div>
        </div>
      </div>

      <div class="card-subheader">
        <div class="order-date">${formattedDate}</div>
        <div class="order-time">${formattedTime}</div>
      </div>

      <hr class="divider" />
      <div class="card-content">
      <table class="items-table">
        <thead>
          <tr><th>Qty</th><th>Items</th><th>Price</th></tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
      </div>

      <hr class="divider" />

      <div class="card-bottom">
        <div class="left-footer">
          <div class="subtotal">
            <span>SubTotal</span>
            <span class="amount">Rs.${order.total}</span>
          </div>
          <div class="dinein"><strong>${order.order_type === 'dinein' ? 'Dine In' : 'Delivery'}</strong></div>
        </div>
        <div class="right-footer">
          <button class="delete-icon">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `;

    allOrdersGrid.appendChild(card);
    setupCard(card, order);
  }

  function updateCardStatusVisuals(card, statusValue) {
    const status = statusMap[statusValue];
    if (!status) return;

    const statusBox = card.querySelector(".status-box");
    const dot = card.querySelector(".dot");

    if (statusBox) {
      statusBox.textContent = status.label;
      statusBox.style.backgroundColor = status.boxBg;
      statusBox.style.color = "#000";
    }

    if (dot) {
      dot.style.backgroundColor = status.dot;
    }

    card.setAttribute("data-status", statusValue);
  }

  function filterCardsForTab(tabName) {
    const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : "";
    
    allCards.forEach(cardData => {
      const card = cardData.element;
      const cardStatus = card.getAttribute("data-status") || "Pending";
      const cardTab = statusMap[cardStatus]?.tab || "in-process";
      
      let shouldShowForTab = false;
      if (tabName === "all") {
        shouldShowForTab = cardTab !== "cancelled";
      } else {
        shouldShowForTab = cardTab === tabName;
      }
      
      const matchesSearch =
        searchTerm === "" ||
        cardData.customerName.includes(searchTerm) ||
        cardData.orderId.toLowerCase().includes(searchTerm);
      
      if (shouldShowForTab && matchesSearch) {
        card.classList.remove("hidden");
      } else {
        card.classList.add("hidden");
      }
    });
  }

  function setupCard(card, orderData) {
    const dropdown = card.querySelector(".status-dropdown");
    const deleteBtn = card.querySelector(".delete-icon");

    if (!dropdown || !deleteBtn) return;

    updateCardStatusVisuals(card, orderData.status);

    const cardData = {
      element: card,
      customerName: orderData.customer_name ? orderData.customer_name.toLowerCase() : "customer",
      orderId: orderData.order_number
    };
    allCards.push(cardData);

    const updateDBStatus = (newStatus) => {
      fetch(`${API_URL}/${orderData.id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      })
      .then(res => res.json())
      .then(() => {
        updateCardStatusVisuals(card, newStatus);
        const currentTab = document.querySelector(".tab.active")?.dataset.tab || "all";
        filterCardsForTab(currentTab);
      });
    };

    dropdown.addEventListener("change", (e) => {
      updateDBStatus(e.target.value);
    });

    deleteBtn.addEventListener("click", (e) => {
      e.preventDefault();
      updateDBStatus("Cancelled");
      
      card.classList.add("cancelled");
      dropdown.value = "Cancelled";
      dropdown.disabled = true;

      const dot = card.querySelector(".dot");
      if (dot) dot.style.display = "none";
    });
    
    if (orderData.status === "Cancelled") {
       card.classList.add("cancelled");
       dropdown.disabled = true;
       const dot = card.querySelector(".dot");
       if (dot) dot.style.display = "none";
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const currentTab = document.querySelector(".tab.active")?.dataset.tab || "all";
      filterCardsForTab(currentTab);
    });
  }

  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;

      document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      filterCardsForTab(target);
    });
  });

  const allTab = document.querySelector('.tab[data-tab="all"]');
  if (allTab) {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    allTab.classList.add("active");
  }

  // Initial fetch
  fetchOrders();
});
