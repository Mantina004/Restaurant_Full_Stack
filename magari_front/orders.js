document.addEventListener('DOMContentLoaded', () => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      window.location.href = 'login.html';
      return;
    }
  
    const user = JSON.parse(userStr);
    const currentContainer = document.getElementById('current-orders-container');
    const pastContainer = document.getElementById('past-orders-container');
  
    fetch(`http://127.0.0.1:8000/api/user/${user.id}/orders`)
      .then(res => res.json())
      .then(orders => {
        currentContainer.innerHTML = '';
        pastContainer.innerHTML = '';
  
        if (orders.length === 0) {
            currentContainer.innerHTML = '<h3 style="color:#aaa;">You have no active orders. Go to the <a href="menu.html" style="color:#79A56E;">Menu</a> to start ordering!</h3>';
            pastContainer.innerHTML = '<h3 style="color:#aaa;">No past orders.</h3>';
            return;
        }

        let hasCurrent = false;
        let hasPast = false;
  
        orders.forEach(order => {
            const card = document.createElement('div');
            card.className = 'tracking-card';
            
            const dateObj = new Date(order.created_at);
            const dateStr = dateObj.toLocaleDateString([], {weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'});
            const timeStr = dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            let statusIcon = '';
            let statusText = order.status;
            if (order.status === 'In Kitchen') statusIcon = '<i class="fa-regular fa-clock"></i>';
            if (order.status === 'Cooking') statusIcon = '<i class="fa-solid fa-fire-burner"></i>';
            if (order.status === 'Out for Delivery') statusIcon = '<i class="fa-solid fa-truck"></i>';
            if (order.status === 'Delivered') statusIcon = '<i class="fa-solid fa-check"></i>';
            if (order.status === 'Served') statusIcon = '<i class="fa-solid fa-utensils"></i>';
            if (order.status === 'Cancelled') statusIcon = '<i class="fa-solid fa-xmark"></i>';
  
            const itemsHtml = order.items.map(item => `
              <tr>
                  <td style="width: 50px; color: #79A56E; font-weight: bold;">x${item.quantity}</td>
                  <td>${item.item_name}</td>
                  <td style="text-align: right;">Rs. ${item.price}</td>
              </tr>
            `).join('');
  
            card.innerHTML = `
              <div class="tracking-header">
                  <div>
                      <div class="tracking-badge">${order.order_number}</div>
                  </div>
                  <div class="tracking-top-right">
                      <div class="tracking-status status-${order.status.replace(/\s+/g, '-')}">${statusIcon} ${statusText}</div>
                      <div class="tracking-date">${dateStr} at ${timeStr}</div>
                  </div>
              </div>
              
              <table class="tracking-table">
                  <thead>
                      <tr>
                          <th>Qty</th>
                          <th>Item</th>
                          <th style="text-align: right;">Price</th>
                      </tr>
                  </thead>
                  <tbody>
                      ${itemsHtml}
                  </tbody>
              </table>
              
              <div class="tracking-footer">
                  <div class="tracking-subtotal">Total: Rs. ${order.total}</div>
                  <div class="tracking-type">${order.order_type === 'delivery' ? 'Delivery' : 'Dine In'}</div>
              </div>
            `;
            
            if (order.status === 'Delivered' || order.status === 'Cancelled' || order.status === 'Served') {
                pastContainer.appendChild(card);
                hasPast = true;
            } else {
                currentContainer.appendChild(card);
                hasCurrent = true;
            }
        });

        if (!hasCurrent) {
            currentContainer.innerHTML = '<h3 style="color:#aaa; width: 100%;">No active orders right now.</h3>';
        }
        if (!hasPast) {
            pastContainer.innerHTML = '<h3 style="color:#aaa; width: 100%;">No past orders.</h3>';
        }
      })
      .catch(err => {
        console.error(err);
        currentContainer.innerHTML = '<h3 style="color:#d9534f;">Failed to load orders.</h3>';
      });
  });
