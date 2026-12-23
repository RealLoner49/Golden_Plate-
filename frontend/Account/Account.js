(function () {
  const API_BASE = window.GoldenPlateApiBase || "http://localhost:4000/api";
  const TOKEN_KEY = "goldenPlateCustomerToken";
  const PROFILE_KEY = "goldenPlateCustomerProfile";
  const ordersNode = document.querySelector("[data-account-orders]");
  const summaryNode = document.querySelector("[data-account-summary]");
  const logoutButton = document.querySelector("[data-logout]");
  const token = localStorage.getItem(TOKEN_KEY);

  if (!token) {
    window.location.href = `../Auth/Login.html?redirect=${encodeURIComponent("../Account/Account.html")}`;
    return;
  }

  function formatPrice(amount) {
    return `N${Number(amount || 0).toLocaleString()}`;
  }

  function formatDate(value) {
    return new Intl.DateTimeFormat("en-NG", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(value));
  }

  async function apiRequest(path) {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (response.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(PROFILE_KEY);
      window.location.href = `../Auth/Login.html?redirect=${encodeURIComponent("../Account/Account.html")}`;
      throw new Error("Login required");
    }

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    return response.json();
  }

  function renderOrders(orders) {
    if (!orders.length) {
      ordersNode.innerHTML = `
        <div class="account-empty">
          <h2>No orders yet</h2>
          <p>Your completed checkout orders will appear here.</p>
          <a href="../Menu/menu.html">Browse Menu</a>
        </div>
      `;
      return;
    }

    ordersNode.innerHTML = orders.map((order) => `
      <article class="account-order">
        <div>
          <h2>${order.id}</h2>
          <p>${formatDate(order.createdAt)} • ${order.deliveryMethod} • ${order.status.replaceAll("_", " ")}</p>
          <p>${order.items.map((item) => `${item.quantity}x ${item.title}`).join(", ")}</p>
        </div>
        <strong>${formatPrice(order.totals?.total)}</strong>
      </article>
    `).join("");
  }

  async function loadAccount() {
    const [{ user }, orders] = await Promise.all([
      apiRequest("/auth/customer/me"),
      apiRequest("/orders/mine")
    ]);

    localStorage.setItem(PROFILE_KEY, JSON.stringify(user));
    summaryNode.textContent = `${user.name} • ${user.email}`;
    renderOrders(orders);
  }

  logoutButton.addEventListener("click", () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(PROFILE_KEY);
    window.location.href = "../Home/index.html";
  });

  loadAccount().catch(() => {
    ordersNode.innerHTML = `
      <div class="account-empty">
        <h2>Could not load account</h2>
        <p>Please check that the backend is running and MongoDB is connected.</p>
      </div>
    `;
  });
})();
