document.addEventListener('DOMContentLoaded', function () {
  const cartItemsContainer = document.querySelector('.cart-items');
  const cartIconBtn = document.querySelector('.cart-icon-btn');
  const imagePanel = document.getElementById('imagePanel');
  const cartPanel = document.getElementById('cartPanel');
  const subtotalEl = document.querySelector('.cart-summary div span:last-child');
  const dishGrid = document.getElementById('dishGrid');

  const orderTypeDropdown = document.getElementById('mainOrderTypeDropdown');
  const orderTypeButtons = document.querySelectorAll('.order-type-btn');

  const continueToPaymentBtn = document.querySelector('.payment-btn');
  const confirmPaymentPanel = document.getElementById('confirmPaymentPanel');
  const backToCartBtn = document.getElementById('backToCartBtn');
  const overlay = document.querySelector('.overlay');
  const addOrderBtn = document.querySelector('.add-order-btn');
  const paymentForm = document.querySelector('.payment-form');

  // Hide Confirm & Payment Panel initially
  confirmPaymentPanel.style.display = 'none';
  overlay.style.display = 'none';

  let cart = JSON.parse(sessionStorage.getItem('cart')) || {};
  let cartOpen = false;

  // --- Fetch Menu Items from API ---
  fetch('http://127.0.0.1:8000/api/menu')
    .then(response => response.json())
    .then(data => {
      dishGrid.innerHTML = '';
      data.forEach(item => {
        // Build card HTML
        const card = document.createElement('div');
        card.className = 'dish-card';
        card.dataset.category = item.category.toLowerCase();
        
        let imgHtml = item.productImg;
        // If image URL is not an HTML tag, wrap it.
        if (!imgHtml.startsWith('<img')) {
          imgHtml = `<img src="${imgHtml}" alt="${item.name}" />`;
        }

        // Apply any specific style adjustments if it was purely image URL
        // In our seed data, we put productImg as the full tag or just url. The backend returns full URL or tag based on how it was saved.
        card.innerHTML = `
          ${imgHtml}
          <p class="dishName inter">${item.name}</p>
          <p class="inter"><small>${item.description}</small></p>
          <span>Rs. ${item.price}</span>
        `;
        
        // Add click listener
        card.addEventListener('click', function () {
          const dishName = item.name;
          const wasEmpty = Object.keys(cart).length === 0;

          if (cart[dishName]) {
            delete cart[dishName];
            card.classList.remove('selected');
          } else {
            // Extract src from the generated img tag
            const imgElement = card.querySelector('img');
            const imgSrc = imgElement ? imgElement.getAttribute('src') : '';
            
            cart[dishName] = {
              name: dishName,
              img: imgSrc,
              price: item.price,
              quantity: 1
            };

            card.classList.add('selected');

            if (wasEmpty) {
              showCart();
            }
          }

          updateCartUI();
        });

        // Initialize selected UI if already in cart
        if (cart[item.name]) {
          card.classList.add('selected');
        }

        card.addEventListener('mouseenter', function () {
          if (!cart[item.name]) {
            card.classList.add('hover');
          }
        });

        card.addEventListener('mouseleave', function () {
          card.classList.remove('hover');
        });

        dishGrid.appendChild(card);
      });
    })
    .catch(error => console.error('Error fetching menu:', error));


  // --- Sync Dropdown and Cart panel buttons ---
  orderTypeDropdown.addEventListener('change', function () {
    const selectedType = orderTypeDropdown.value;
    orderTypeButtons.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-type') === selectedType);
    });
  });

  orderTypeButtons.forEach(btn => {
    btn.addEventListener('click', function () {
      orderTypeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      orderTypeDropdown.value = btn.getAttribute('data-type');
    });
  });

  // --- Cart UI ---
  cartIconBtn.addEventListener('click', function () {
    cartOpen = !cartOpen;
    if (cartOpen) {
      showCart();
    } else {
      showImagePanel();
    }
  });

  function updateCartUI() {
    cartItemsContainer.innerHTML = '';

    let subtotal = 0;
    let totalQty = 0;

    Object.values(cart).forEach(item => {
      subtotal += item.price * item.quantity;
      totalQty += item.quantity;

      const cartItem = document.createElement('div');
      cartItem.classList.add('cart-item');

      cartItem.innerHTML = `
        <div class="item-info">
          <img src="${item.img}" alt="Dish" />
          <div>
            <p>${item.name}</p>
            <small>Rs. ${item.price}</small>
          </div>
        </div>
        <input type="number" value="${item.quantity}" min="1" />
        <span>Rs. ${item.price * item.quantity}</span>
        <i class="fas fa-trash trash"></i>
      `;

      cartItem.querySelector('input').addEventListener('input', function () {
        const newQty = parseInt(this.value);
        if (newQty >= 1) {
          cart[item.name].quantity = newQty;
          updateCartUI();
        }
      });

      cartItem.querySelector('.trash').addEventListener('click', function () {
        delete cart[item.name];
        updateCartUI();
        // Remove selected class from dish card
        const dishCards = document.querySelectorAll('.dish-card');
        dishCards.forEach(card => {
          if (card.querySelector('.dishName').textContent.trim() === item.name) {
            card.classList.remove('selected');
          }
        });
      });

      cartItemsContainer.appendChild(cartItem);
    });

    document.querySelector('.cart-summary div:nth-child(1) span:last-child').textContent = `Rs. 0`;
    document.querySelector('.cart-summary div:nth-child(2) span:last-child').textContent = `Rs. ${subtotal}`;

    const cartBadge = document.querySelector('.cart-icon-btn .cart-badge');
    cartBadge.textContent = totalQty;

    // --- Enable/Disable Continue to Payment ---
    if (Object.keys(cart).length === 0) {
      continueToPaymentBtn.disabled = true;
      continueToPaymentBtn.style.opacity = '0.5';
      continueToPaymentBtn.style.cursor = 'not-allowed';
    } else {
      continueToPaymentBtn.disabled = false;
      continueToPaymentBtn.style.opacity = '1';
      continueToPaymentBtn.style.cursor = 'pointer';
    }

    sessionStorage.setItem('cart', JSON.stringify(cart));
  }

  function showCart() {
    imagePanel.style.display = 'none';
    cartPanel.style.display = 'block';
    const cartImg = document.querySelector('.cart');
    if (cartImg) cartImg.classList.add('cart-green');
    cartOpen = true;
    updateCartUI();
  }

  function showImagePanel() {
    cartPanel.style.display = 'none';
    imagePanel.style.display = 'block';
    const cartImg = document.querySelector('.cart');
    if (cartImg) cartImg.classList.remove('cart-green');
    cartOpen = false;
  }

  // --- Confirm Panel Logic ---
  function updateConfirmPanel() {
    const confirmItemsContainer = document.querySelector('.confirm-items');
    const confirmSubtotalEl = document.getElementById('confirmSubtotal');

    confirmItemsContainer.innerHTML = '';
    let subtotal = 0;

    Object.values(cart).forEach(item => {
      const confirmItem = document.createElement('div');
      confirmItem.classList.add('confirm-item');
      confirmItem.innerHTML = `
        <img src="${item.img}" alt="${item.name}">
        <div class="item-info">
          <p>${item.name}</p>
          <small>Rs. ${item.price}</small>
        </div>
        <div class="quantity">${item.quantity}</div>
      `;
      subtotal += item.price * item.quantity;
      confirmItemsContainer.appendChild(confirmItem);
    });

    confirmSubtotalEl.textContent = `Rs. ${subtotal}`;
  }

  continueToPaymentBtn.addEventListener('click', function () {
    if (orderTypeDropdown.value === 'delivery') {
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        sessionStorage.setItem('pendingCheckout', 'true');
        window.location.href = 'profile.html';
        return;
      }
      const user = JSON.parse(userStr);
      if (!user.address || user.address.trim() === '') {
        sessionStorage.setItem('pendingCheckout', 'true');
        window.location.href = 'profile.html';
        return;
      }
    }

    cartPanel.style.display = 'none';
    confirmPaymentPanel.style.display = 'flex';
    overlay.style.display = 'block';
    updateConfirmPanel();
  });

  backToCartBtn.addEventListener('click', function () {
    confirmPaymentPanel.style.display = 'none';
    cartPanel.style.display = 'block';
    overlay.style.display = 'none';
  });

  addOrderBtn.addEventListener('click', function () {
    confirmPaymentPanel.style.display = 'none';
    cartPanel.style.display = 'flex';
    overlay.style.display = 'none';
  });

  overlay.addEventListener('click', function () {
    confirmPaymentPanel.style.display = 'none';
    cartPanel.style.display = 'block';
    overlay.style.display = 'none';
  });

  const paymentMethods = document.querySelectorAll('.payment-method');
  paymentMethods.forEach(method => {
    method.addEventListener('click', function () {
      paymentMethods.forEach(m => m.classList.remove('active'));
      method.classList.add('active');
    });
  });

  document.querySelector('.cancel-btn').addEventListener('click', function () {
    confirmPaymentPanel.style.display = 'none';
    // Just close everything
    cartPanel.style.display = 'block';
    overlay.style.display = 'none';
  });

  // --- Submit Order API ---
  paymentForm.addEventListener('submit', function (e) {
    e.preventDefault();
    
    let subtotal = 0;
    const itemsPayload = Object.values(cart).map(item => {
      subtotal += item.price * item.quantity;
      return {
        name: item.name,
        quantity: item.quantity,
        price: item.price
      };
    });

    const userStr = localStorage.getItem('user');
    let userId = null;
    if (userStr) {
        userId = JSON.parse(userStr).id;
    }

    const orderPayload = {
      order_type: orderTypeDropdown.value,
      total: subtotal,
      user_id: userId,
      items: itemsPayload
    };

    fetch('http://127.0.0.1:8000/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderPayload)
    })
    .then(response => response.json())
    .then(data => {
      // Clear cart
      cart = {};
      updateCartUI();
      sessionStorage.removeItem('cart');
      
      // Close payment modal
      confirmPaymentPanel.style.display = 'none';
      overlay.style.display = 'none';
      
      // Reset dish card selections
      const dishCards = document.querySelectorAll('.dish-card');
      dishCards.forEach(c => c.classList.remove('selected'));
      
      // Show image panel
      showImagePanel();
      
      // Show success modal
      const modalHtml = `
        <div id="successPopupOverlay" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:9998;" onclick="this.nextElementSibling.remove(); this.remove();"></div>
        <div id="successPopup" style="position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); background:#F9F9F9; padding:40px; border-radius:12px; box-shadow:0 10px 25px rgba(0,0,0,0.2); text-align:center; z-index:9999; font-family:'Inter', sans-serif; width: 350px;">
           <div style="background:#79A56E; color:white; width: 60px; height: 60px; border-radius: 50%; display:flex; align-items:center; justify-content:center; font-size: 30px; margin: 0 auto 20px auto;">
             <i class="fa-solid fa-check"></i>
           </div>
           <h2 style="color:#11273F; margin-bottom:10px;">Order Placed!</h2>
           <p style="margin-bottom:25px; color:#555; line-height: 1.5;">Your order <strong>${data.order.order_number}</strong> has been successfully placed. You can track it in the orders page.</p>
           <button onclick="window.location.href='orders.html'" style="background:#79A56E; color:white; padding:12px 30px; border:none; border-radius:8px; cursor:pointer; font-weight:600; font-size: 16px; width: 100%;">Track Order</button>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', modalHtml);
    })
    .catch(err => {
      console.error(err);
      alert('There was an error placing your order.');
    });
  });

  // --- Check if we returned from profile update during checkout ---
  if (sessionStorage.getItem('openCart') === 'true') {
    sessionStorage.removeItem('openCart');
    if (Object.keys(cart).length > 0) {
      showCart();
      // Add slight delay to allow UI to render first
      setTimeout(() => {
        continueToPaymentBtn.click();
      }, 100);
    }
  }

  // --- Check if we navigated strictly to open the cart panel ---
  if (sessionStorage.getItem('openCartOnly') === 'true' || window.location.hash === '#cart') {
    sessionStorage.removeItem('openCartOnly');
    window.location.hash = ''; // clear hash to prevent re-triggering randomly
    
    // Slight delay to ensure DOM is ready and panels exist
    setTimeout(() => {
        showCart();
    }, 100);
  }
});
