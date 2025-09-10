// Load dashboard data
async function loadDashboardData() {
  try {
    const response = await fetch(`${CONFIG.API_BASE}/admin/dashboard`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });

    if (response.ok) {
      const data = await response.json();

      const statsGrid = document.getElementById('dashboard-stats');
      statsGrid.innerHTML = `
        <div class="stat-card">
          <div class="stat-value">¥${data.total_revenue.toFixed(2)}</div>
          <div class="stat-label">Total Recharge</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${data.total_orders}</div>
          <div class="stat-label">Total Orders</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${data.success_rate.toFixed(1)}%</div>
          <div class="stat-label">Success Rate</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${data.active_accounts}</div>
          <div class="stat-label">Active Accounts</div>
        </div>
      `;

      const accountPerformance = document.getElementById('account-performance');
      accountPerformance.innerHTML = '';
      data.account_performance.forEach(account => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${account.username}</td>
          <td>${account.success_rate.toFixed(1)}%</td>
          <td>¥${account.total_amount.toFixed(2)}</td>
          <td><span class="status-badge status-success">Active</span></td>
        `;
        accountPerformance.appendChild(row);
      });

      document.getElementById('last-updated').textContent = new Date().toLocaleString();
    } else {
      console.error('Failed to load dashboard data');
    }
  } catch (error) {
    console.error('Error loading dashboard data:', error);
  }
}

// Load proxy accounts
async function loadProxyAccounts() {
  try {
    const response = await fetch(`${CONFIG.API_BASE}/admin/proxy-accounts`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });

    if (response.ok) {
      const accounts = await response.json();
      state.accounts = accounts;

      const accountsList = document.getElementById('proxy-accounts-list');
      accountsList.innerHTML = '';

      accounts.forEach(account => {
        const accountElement = document.createElement('div');
        accountElement.style.marginBottom = '1rem';
        accountElement.style.padding = '1rem';
        accountElement.style.border = '1px solid var(--light-gray)';
        accountElement.style.borderRadius = '5px';

        accountElement.innerHTML = `
          <h4>${account.username} (${account.platform})</h4>
          <p><strong>Status:</strong> <span class="status-badge ${account.status === 'active' ? 'status-success' : 'status-failed'}">${account.status}</span></p>
          <p><strong>Priority:</strong> ${account.priority}</p>
          <button class="test-login-btn" data-id="${account.id}">Test Login</button>
        `;

        accountsList.appendChild(accountElement);
      });

      document.querySelectorAll('.test-login-btn').forEach(btn => {
        btn.addEventListener('click', e => {
          const accountId = e.target.getAttribute('data-id');
          testLogin(accountId);
        });
      });
    } else {
      console.error('Failed to load proxy accounts');
    }
  } catch (error) {
    console.error('Error loading proxy accounts:', error);
  }
}

// Test login
async function testLogin(accountId) {
  try {
    const response = await fetch(`${CONFIG.API_BASE}/admin/test-login/${accountId}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${state.token}` }
    });

    if (response.ok) {
      const data = await response.json();
      alert(`Login test ${data.success ? 'successful' : 'failed'}: ${data.message}`);
    } else {
      const errorData = await response.json();
      alert(`Login test failed: ${errorData.error}`);
    }
  } catch (error) {
    console.error('Error testing login:', error);
    alert('Network error. Please try again.');
  }
}

// Load orders
async function loadOrders() {
  const search = document.getElementById('order-search').value;
  const status = document.getElementById('status-filter').value;
  const page = state.ordersPagination.currentPage;
  const limit = state.ordersPagination.limit;

  try {
    let url = `${CONFIG.API_BASE}/admin/orders?page=${page}&limit=${limit}`;
    if (status) url += `&status=${status}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;

    const response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });

    if (response.ok) {
      const data = await response.json();
      state.orders = data.orders;
      state.ordersPagination.totalPages = data.totalPages;

      const ordersTable = document.getElementById('orders-table');
      ordersTable.innerHTML = '';

      data.orders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>#ORD-${order.id}</td>
          <td>¥${order.amount.toFixed(2)}</td>
          <td>${order.username || 'N/A'}</td>
          <td><span class="status-badge status-${order.status}">${order.status}</span></td>
          <td>${new Date(order.created_at).toLocaleString()}</td>
        `;
        ordersTable.appendChild(row);
      });

      document.getElementById('page-info').textContent = `Page ${data.page} of ${data.totalPages}`;
      document.getElementById('prev-page').disabled = data.page <= 1;
      document.getElementById('next-page').disabled = data.page >= data.totalPages;
    } else {
      console.error('Failed to load orders');
    }
  } catch (error) {
    console.error('Error loading orders:', error);
  }
}

// Load routing config
async function loadRoutingConfig() {
  try {
    const response = await fetch(`${CONFIG.API_BASE}/admin/config`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });

    if (response.ok) {
      const config = await response.json();
      state.config = config;

      document.getElementById('routing-strategy').value = config.routing_strategy;
      document.getElementById('amount-threshold').value = config.amount_threshold;
      document.getElementById('failover-strategy').value = config.failover_strategy;

      await loadProxyAccounts();

      const routingTable = document.getElementById('routing-table');
      routingTable.innerHTML = '';
      state.accounts.forEach(account => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${account.priority}</td>
          <td>${account.username}</td>
          <td>¥${(Math.random() * 2000).toFixed(2)}</td>
          <td><span class="status-badge ${account.status === 'active' ? 'status-success' : 'status-failed'}">${account.status}</span></td>
        `;
        routingTable.appendChild(row);
      });
    } else {
      console.error('Failed to load routing config');
    }
  } catch (error) {
    console.error('Error loading routing config:', error);
  }
}

// Save configuration
async function saveConfig() {
  const routingStrategy = document.getElementById('routing-strategy').value;
  const amountThreshold = document.getElementById('amount-threshold').value;
  const failoverStrategy = document.getElementById('failover-strategy').value;

  try {
    const response = await fetch(`${CONFIG.API_BASE}/admin/config`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify({
        routing_strategy: routingStrategy,
        amount_threshold: parseFloat(amountThreshold),
        failover_strategy: failoverStrategy
      })
    });

    if (response.ok) {
      alert('Configuration saved successfully!');
    } else {
      const errorData = await response.json();
      alert(`Failed to save configuration: ${errorData.error}`);
    }
  } catch (error) {
    console.error('Error saving configuration:', error);
    alert('Network error. Please try again.');
  }
}